"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type { SiteContent } from "@/shared/content/siteContentSchema";
import { useAdminActions } from "./useAdminActions";
import { setAtPath } from "@/shared/lib/pathUtils";
import { describeActionError } from "@/shared/lib/actionErrors";
import type { ConfirmOptions } from "@/features/admin/components/ConfirmDialog";
import type {
  Device,
  PreviewApi,
} from "@/features/admin/components/VisualEditor";

type SaveStatus = "idle" | "saved";

const statusLabel: Record<SaveStatus, string> = {
  idle: "All changes saved",
  saved: "Saved",
};
const statusDot: Record<SaveStatus, string> = {
  idle: "bg-[#c3c9d4]",
  saved: "bg-admin-teal",
};

export function useContentEditor() {
  const reduced = useReducedMotion();
  const {
    editions,
    editionsQuery,
    editionsBusy,
    currentEditionId,
    saveDraft,
    saveDraftFailed,
    saveDraftError,
    publishEdition,
    unpublish,
    createEdition,
    publishing,
    unpublishing,
    creatingEdition,
  } = useAdminActions();

  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [tab, setTab] = useState<"visual" | "fields">("visual");
  const [device, setDevice] = useState<Device>("desktop");
  const [toast, setToast] = useState<{
    message: string;
    undo?: () => void;
  } | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<ConfirmOptions | null>(
    null,
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [draftError, setDraftError] = useState<string | null>(null);
  const previewApi = useRef<PreviewApi | null>(null);
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSaveRef = useRef<{ id: string; draft: SiteContent } | null>(
    null,
  );

  useEffect(() => {
    const edition = editions.find((e) => e.id === currentEditionId);
    if (!edition) return;
    setDraft(edition.draft);
    setSaved(edition.draft);
    setStatus("idle");
    setDraftError(null);
    return () => {
      if (autosaveTimer.current) {
        clearTimeout(autosaveTimer.current);
        autosaveTimer.current = null;
      }
      if (pendingSaveRef.current) {
        void saveDraft(pendingSaveRef.current).catch(() => {});
        pendingSaveRef.current = null;
      }
    };
  }, [currentEditionId]);

  useEffect(() => {
    if (!draft || !saved || !currentEditionId) return;
    if (JSON.stringify(draft) === JSON.stringify(saved)) return;
    pendingSaveRef.current = { id: currentEditionId, draft };
    autosaveTimer.current = setTimeout(async () => {
      autosaveTimer.current = null;
      const pending = pendingSaveRef.current;
      pendingSaveRef.current = null;
      if (!pending) return;
      try {
        await saveDraft(pending);
        setSaved(pending.draft);
        setStatus("saved");
        setDraftError(null);
      } catch (e) {
        setDraftError(describeActionError(e, "Save draft"));
      }
    }, 900);
    return () => {
      if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
      autosaveTimer.current = null;
    };
  }, [draft, saved, currentEditionId, saveDraft]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.undo ? 6000 : 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Also surface a final failure from useAdminActions' automatic timeout retry.
  useEffect(() => {
    if (saveDraftFailed && saveDraftError) {
      setDraftError(describeActionError(saveDraftError, "Save draft"));
    }
  }, [saveDraftFailed, saveDraftError]);

  const current = editions.find((e) => e.id === currentEditionId) ?? null;
  const liveEdition = editions.find((e) => e.isLive) ?? null;
  const hasDraftChanges = Boolean(
    current &&
    draft &&
    JSON.stringify(draft) !== JSON.stringify(current.published),
  );
  const error =
    editionsQuery.error instanceof Error ? editionsQuery.error.message : null;

  const update = (path: string, value: unknown) => {
    setDraft((d) => (d ? setAtPath(d, path, value) : d));
  };

  const retryDraft = () => {
    if (!currentEditionId || !draft) return;
    setDraftError(null);
    saveDraft({ id: currentEditionId, draft })
      .then(() => {
        setSaved(draft);
        setStatus("saved");
      })
      .catch((e) => setDraftError(describeActionError(e, "Save draft")));
  };

  const performPublish = async () => {
    if (!currentEditionId || !draft) return;
    if (autosaveTimer.current) {
      clearTimeout(autosaveTimer.current);
      autosaveTimer.current = null;
      pendingSaveRef.current = null;
    }
    try {
      const edition = await publishEdition(currentEditionId, draft);
      setSaved(draft);
      setStatus("saved");
      setDraftError(null);
      setToast({ message: `${edition.name} is live` });
    } catch (e) {
      setToast({ message: describeActionError(e, "Publish") });
    }
  };

  const handlePublish = () => {
    if (!currentEditionId || !draft || !hasDraftChanges) return;
    setPendingConfirm({
      title: `Publish ${current?.name ?? "this edition"}?`,
      message: "The live site updates immediately with this edition's draft.",
      confirmLabel: "Publish",
      onConfirm: () => void performPublish(),
    });
  };

  const handleRevert = () => {
    if (!current?.published || !draft || !hasDraftChanges) return;
    const previousDraft = draft;
    setDraft(current.published);
    setToast({
      message: "Restored published version as draft",
      undo: () => setDraft(previousDraft),
    });
  };

  const performUnpublish = async () => {
    try {
      await unpublish();
      setToast({
        message: "Site unpublished — visitors now see the inactive page",
      });
      setSettingsOpen(false);
    } catch (e) {
      setToast({ message: describeActionError(e, "Unpublish the site") });
    }
  };

  const handleUnpublishSite = () => {
    if (!liveEdition) return;
    setPendingConfirm({
      title: "Unpublish the entire site?",
      message:
        "Visitors will see the inactive page until you publish an edition again.",
      confirmLabel: "Unpublish site",
      tone: "danger",
      onConfirm: () => void performUnpublish(),
    });
  };

  const handleCreateEdition = async () => {
    const name = newName.trim();
    if (!name || !currentEditionId) return;
    try {
      const edition = await createEdition({
        name,
        cloneFromId: currentEditionId,
      });
      setNewOpen(false);
      setNewName("");
      setToast({
        message: `Created ${edition.name} as a copy of ${current?.name ?? "the current edition"}`,
      });
    } catch (e) {
      setToast({ message: describeActionError(e, "Create edition") });
    }
  };

  return {
    reduced,
    editions,
    editionsQuery,
    editionsBusy,
    currentEditionId,
    draft,
    status,
    statusLabel,
    statusDot,
    tab,
    setTab,
    device,
    setDevice,
    toast,
    setToast,
    pendingConfirm,
    setPendingConfirm,
    settingsOpen,
    setSettingsOpen,
    newOpen,
    setNewOpen,
    newName,
    setNewName,
    previewApi,
    current,
    liveEdition,
    hasDraftChanges,
    error,
    update,
    handlePublish,
    handleRevert,
    handleUnpublishSite,
    handleCreateEdition,
    draftError,
    retryDraft,
    dismissDraftError: () => setDraftError(null),
    publishing,
    unpublishing,
    creatingEdition,
  };
}
