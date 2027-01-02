"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type {
  EventEdition,
  Registration,
  SiteContent,
} from "@/shared/content/siteContentSchema";
import { apiClient, ApiClientError } from "@/shared/lib/apiUtilsClient";
import { isTimeout } from "@/shared/lib/actionErrors";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_IMAGE_BYTES,
} from "@/shared/lib/uploadLimits";
import { downloadCsv, toCsv } from "@/features/admin/lib/submissionsCsv";

const editionsKey = ["editions"] as const;
const submissionsKey = (eventId?: string) =>
  ["submissions", eventId ?? "all"] as const;
const editionsMutationKey = ["admin", "editions"] as const;

export type UploadVariables = {
  file: File;
  onOptimistic: (preview: {
    url: string;
    path: string;
    width: number;
    height: number;
  }) => void;
  onRollback?: () => void;
};

async function readImageSize(
  file: File,
): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return {
      width: Math.max(1, img.naturalWidth),
      height: Math.max(1, img.naturalHeight),
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Client-side validation + raster-to-WebP conversion before any upload request. */
async function prepareImageUpload(
  file: File,
): Promise<{ file: File; width: number; height: number }> {
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    throw new ApiClientError("Unsupported image type", {
      code: "UNSUPPORTED_MEDIA_TYPE",
      status: 415,
    });
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new ApiClientError("Image too large", {
      code: "PAYLOAD_TOO_LARGE",
      status: 413,
    });
  }
  if (file.type === "image/svg+xml") {
    const { width, height } = await readImageSize(file);
    return { file, width, height };
  }

  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new ApiClientError("Could not process image", {
      code: "BAD_REQUEST",
      status: 400,
    });
  }
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.85),
  );
  if (!blob) {
    throw new ApiClientError("Could not process image", {
      code: "BAD_REQUEST",
      status: 400,
    });
  }
  const converted = new File(
    [blob],
    `${file.name.replace(/\.[^.]+$/, "")}.webp`,
    { type: "image/webp" },
  );
  if (converted.size > MAX_IMAGE_BYTES) {
    throw new ApiClientError("Image too large", {
      code: "PAYLOAD_TOO_LARGE",
      status: 413,
    });
  }
  return { file: converted, width: canvas.width, height: canvas.height };
}

/** Shared optimistic image upload (admin fields + preview iframe). */
export const useUploadImage = () => {
  const qc = useQueryClient();
  const prepared = useRef(
    new WeakMap<
      UploadVariables,
      { file: File; width: number; height: number }
    >(),
  );

  return useMutation({
    mutationKey: ["admin", "upload"],
    mutationFn: async (variables: UploadVariables) => {
      const ready = prepared.current.get(variables);
      if (!ready) {
        throw new ApiClientError("Could not process image", {
          code: "BAD_REQUEST",
          status: 400,
        });
      }
      const fd = new FormData();
      fd.append("file", ready.file);
      fd.append("width", String(ready.width));
      fd.append("height", String(ready.height));
      return apiClient.post<{
        url: string;
        path: string;
        width: number;
        height: number;
      }>("/api/upload", fd, { timeout: 18_000 });
    },
    retry: false,
    onMutate: async (variables) => {
      // Validate + convert before cancelling queries or showing an optimistic preview.
      const ready = await prepareImageUpload(variables.file);
      prepared.current.set(variables, ready);
      // Cancel in-flight queries so they can't overwrite the optimistic preview.
      await qc.cancelQueries({ queryKey: editionsKey });
      const previous = qc.getQueryData<{ editions: EventEdition[] }>(
        editionsKey,
      );
      const previewUrl = URL.createObjectURL(ready.file);
      variables.onOptimistic({
        url: previewUrl,
        path: "",
        width: ready.width,
        height: ready.height,
      });
      return { previous, previewUrl };
    },
    onError: (_error, variables, context) => {
      variables.onRollback?.();
      prepared.current.delete(variables);
      if (context?.previous) qc.setQueryData(editionsKey, context.previous);
      if (context?.previewUrl) URL.revokeObjectURL(context.previewUrl);
    },
    onSuccess: (_data, variables, context) => {
      prepared.current.delete(variables);
      if (context?.previewUrl) URL.revokeObjectURL(context.previewUrl);
    },
  });
};

export const useAdminActions = (eventId?: string) => {
  const qc = useQueryClient();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const editionsQuery = useQuery({
    queryKey: editionsKey,
    queryFn: () => apiClient.get<{ editions: EventEdition[] }>("/api/editions"),
    select: (data) => data.editions,
  });

  const submissionsQuery = useQuery({
    queryKey: submissionsKey(eventId),
    queryFn: () =>
      apiClient.get<{ registrations: Registration[] }>(
        `/api/submissions${eventId ? `?eventId=${eventId}` : ""}`,
      ),
    select: (data) => data.registrations,
  });

  const editions = editionsQuery.data ?? [];
  const currentEditionId =
    searchParams.get("edition") ??
    editions.find((e) => e.isLive)?.id ??
    editions[0]?.id ??
    "";
  const currentEdition =
    editions.find((e) => e.id === currentEditionId) ?? null;

  const selectEdition = (id: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("edition", id);
    router.replace(`${pathname}?${params.toString()}`);
  };

  const signOut = async () => {
    await apiClient.post("/api/signout");
    qc.removeQueries({ queryKey: editionsKey });
    qc.removeQueries({ queryKey: ["submissions"] });
    router.replace("/admin/login");
    router.refresh();
  };

  // I made filtering stay client-side: we're only expecting hundreds of registrations, never
  // thousands 😂 don't ask me how I know... An Idan never Reveals his secrets
  const initialSearch = searchParams.get("q") ?? "";
  const [search, setSearch] = useState(initialSearch);
  const lastPushedSearch = useRef(initialSearch);

  useEffect(() => {
    const qFromUrl = searchParams.get("q") ?? "";
    if (qFromUrl !== lastPushedSearch.current) {
      lastPushedSearch.current = qFromUrl;
      setSearch(qFromUrl);
    }
  }, [searchParams]);

  useEffect(() => {
    const trimmed = search.trim();
    if (trimmed === lastPushedSearch.current) return;
    const timer = setTimeout(() => {
      lastPushedSearch.current = trimmed;
      const params = new URLSearchParams(searchParams.toString());
      if (trimmed) params.set("q", trimmed);
      else params.delete("q");
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        `${pathname}${query ? `?${query}` : ""}`,
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [search, pathname, searchParams]);

  const invalidateEditions = () => {
    if (qc.isMutating({ mutationKey: editionsMutationKey }) === 1) {
      qc.invalidateQueries({ queryKey: editionsKey });
    }
  };
  const invalidateSubmissions = () =>
    qc.invalidateQueries({ queryKey: ["submissions"] });

  const seedPublishedEdition = (edition: EventEdition) => {
    qc.setQueryData<{ editions: EventEdition[] }>(editionsKey, (prev) => {
      if (!prev) return { editions: [edition] };
      return {
        editions: prev.editions.map((e) =>
          e.id === edition.id ? edition : { ...e, isLive: false },
        ),
      };
    });
  };

  const saveDraftMutation = useMutation({
    mutationKey: ["admin", "save-draft"],
    mutationFn: ({ id, draft }: { id: string; draft: SiteContent }) =>
      apiClient.post<{ edition: EventEdition }>("/api/content/draft", {
        id,
        draft,
      }),
    retry: (count, error) => count < 1 && isTimeout(error),
    onMutate: async ({ id, draft }) => {
      await qc.cancelQueries({ queryKey: editionsKey });
      const previous = qc.getQueryData<{ editions: EventEdition[] }>(
        editionsKey,
      );
      qc.setQueryData<{ editions: EventEdition[] }>(editionsKey, (prev) =>
        prev
          ? {
              editions: prev.editions.map((e) =>
                e.id === id ? { ...e, draft } : e,
              ),
            }
          : prev,
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) qc.setQueryData(editionsKey, context.previous);
    },
  });

  const publishMutation = useMutation({
    mutationKey: editionsMutationKey,
    mutationFn: (id: string) =>
      apiClient.post<{ edition: EventEdition }>("/api/content/publish", { id }),
    retry: false,
    onSuccess: ({ edition }) => {
      seedPublishedEdition(edition);
      invalidateEditions();
    },
  });

  const unpublishMutation = useMutation({
    mutationKey: editionsMutationKey,
    mutationFn: () => apiClient.post<{ ok: true }>("/api/content/unpublish"),
    retry: false,
    onSuccess: invalidateEditions,
  });

  const createEditionMutation = useMutation({
    mutationKey: editionsMutationKey,
    mutationFn: (input: { name: string; cloneFromId?: string }) =>
      apiClient.post<{ edition: EventEdition }>(
        "/api/content/create-edition",
        input,
      ),
    retry: false,
    onSuccess: invalidateEditions,
  });

  const publishEdition = async (id: string, draft: SiteContent) => {
    await saveDraftMutation.mutateAsync({ id, draft });
    const { edition } = await publishMutation.mutateAsync(id);
    return edition;
  };

  const createEdition = async (input: {
    name: string;
    cloneFromId?: string;
  }) => {
    const { edition } = await createEditionMutation.mutateAsync(input);
    router.replace(`/admin/content?edition=${edition.id}`);
    return edition;
  };

  const submissions = submissionsQuery.data ?? [];
  const rows = submissions;
  const editionName = (id: string) =>
    editions.find((e) => e.id === id)?.name ?? "—";

  /** All question keys from the published editions + any historical answers. */
  const defined = editions.flatMap((e) =>
    e.published.registration.form.fields.map((f) => f.id),
  );
  const answered = rows.flatMap((r) => Object.keys(r.answers ?? {}));
  const questionKeys = [...new Set([...defined, ...answered])];

  const labelFor = (key: string) =>
    editions
      .flatMap((e) => e.published.registration.form.fields)
      .find((f) => f.id === key)?.label ?? key;

  const previewKeys = questionKeys.slice(0, 4);

  const q = search.trim().toLowerCase();
  const filtered = q
    ? rows.filter((r) =>
        Object.values(r.answers ?? {})
          .map(String)
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
    : rows;

  const exportCsv = () => {
    const columns = [
      ...questionKeys.map((key) => ({ key, header: labelFor(key) })),
      { key: "__consent", header: "Consent" },
      { key: "__submitted", header: "Submitted at" },
    ];
    const data = filtered.map((row) => {
      const out: Record<string, unknown> = {
        __consent: row.consent,
        __submitted: row.submitted_at,
      };
      for (const key of questionKeys) out[key] = row.answers?.[key] ?? "";
      return out;
    });
    const csv = toCsv(data, columns);
    const suffix = eventId
      ? `-${editionName(eventId).replace(/\s+/g, "-")}`
      : "";
    downloadCsv(`fyf-submissions${suffix}.csv`, csv);
  };

  const publishing = publishMutation.isPending;
  const unpublishing = unpublishMutation.isPending;
  const creatingEdition = createEditionMutation.isPending;
  const editionsLoading = editionsQuery.isPending || editionsQuery.isFetching;
  const editionsBusy =
    editionsLoading || creatingEdition || publishing || unpublishing;

  return {
    editions,
    currentEditionId,
    currentEdition,
    selectEdition,
    signOut,
    editionsQuery,
    editionsLoading,
    editionsBusy,
    submissionsQuery,
    submissions,
    search,
    setSearch,
    rows,
    filtered,
    questionKeys,
    labelFor,
    previewKeys,
    editionName,
    exportCsv,
    saveDraft: saveDraftMutation.mutateAsync,
    saveDraftError: saveDraftMutation.error,
    saveDraftFailed: saveDraftMutation.isError,
    publishEdition,
    unpublish: unpublishMutation.mutateAsync,
    createEdition,
    saving: saveDraftMutation.isPending,
    publishing,
    unpublishing,
    creatingEdition,
    invalidateEditions,
    invalidateSubmissions,
  };
};
