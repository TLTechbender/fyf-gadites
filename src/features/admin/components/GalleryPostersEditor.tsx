"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";
import type { Poster } from "@/shared/content/siteContentSchema";
import { useUploadImage } from "@/features/admin/hooks/useAdminActions";
import {
  describeActionError,
  isRetryableError,
} from "@/shared/lib/actionErrors";
import { MAX_IMAGE_LABEL } from "@/shared/lib/uploadLimits";
import { ImageField } from "./ImageField";
import { UploadError } from "./UploadError";

type PendingPoster = {
  file: File;
  preview: string;
  caption: string;
  alt: string;
};

export function GalleryPostersEditor({
  posters,
  onChange,
}: {
  posters: Poster[];
  onChange: (posters: Poster[]) => void;
}) {
  const upload = useUploadImage();
  const [captionDrafts, setCaptionDrafts] = useState<Record<number, string>>(
    {},
  );
  const [captionError, setCaptionError] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingPoster | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [failedUpload, setFailedUpload] = useState<PendingPoster | null>(null);

  const update = (i: number, patch: Partial<Poster>) =>
    onChange(posters.map((p, j) => (j === i ? { ...p, ...patch } : p)));

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= posters.length) return;
    const next = [...posters];
    [next[i], next[j]] = [next[j], next[i]];
    setCaptionDrafts({});
    setCaptionError(null);
    onChange(next);
  };

  const remove = (i: number) => {
    setCaptionDrafts({});
    setCaptionError(null);
    onChange(posters.filter((_, j) => j !== i));
  };

  const closePending = () => {
    if (pending) URL.revokeObjectURL(pending.preview);
    setPending(null);
    setUploadError(null);
  };

  const submitPendingFor = (current: PendingPoster) => {
    const caption = current.caption.trim();
    if (!caption) {
      setUploadError("A caption is required before adding this poster.");
      return;
    }
    const original = posters;
    const alt = current.alt.trim() || caption;
    setUploadError(null);
    setFailedUpload(null);
    upload
      .mutateAsync({
        file: current.file,
        onOptimistic: (preview) =>
          onChange([
            ...original,
            {
              image: {
                url: preview.url,
                path: "",
                alt,
                width: preview.width,
                height: preview.height,
              },
              caption,
            },
          ]),
        onRollback: () => onChange(original),
      })
      .then(({ url, path, width, height }) => {
        onChange([
          ...original,
          { image: { url, path, alt, width, height }, caption },
        ]);
        closePending();
      })
      .catch((e) => {
        setFailedUpload(current);
        setUploadError(describeActionError(e, "Upload image"));
      });
  };

  const submitPending = () => {
    if (pending) submitPendingFor(pending);
  };

  return (
    <div className="grid gap-3">
      <div className="grid gap-2">
        {posters.map((poster, i) => {
          const caption = captionDrafts[i] ?? poster.caption;
          return (
            <div
              key={i}
              className="grid gap-3 rounded-[0.625rem] border border-admin-border bg-white p-3"
            >
              <div className="flex items-center gap-2">
                <strong className="min-w-0 flex-1 text-[0.8125rem] text-admin-ink">
                  Poster {i + 1}
                </strong>
                <div className="flex gap-0.5">
                  <button
                    type="button"
                    className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink disabled:cursor-not-allowed disabled:opacity-40"
                    title="Move up"
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink disabled:cursor-not-allowed disabled:opacity-40"
                    title="Move down"
                    disabled={i === posters.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-danger"
                    title="Delete poster"
                    onClick={() => remove(i)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <ImageField
                label="Poster image"
                image={poster.image}
                onChange={(image) => update(i, { image })}
              />
              <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                <span>
                  Caption <b className="text-admin-danger">*</b>
                </span>
                <input
                  className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
                  value={caption}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCaptionDrafts((d) => ({ ...d, [i]: next }));
                    if (next.trim()) {
                      setCaptionError(null);
                      update(i, { caption: next });
                    } else {
                      setCaptionError("A poster caption is required.");
                    }
                  }}
                  onBlur={() => {
                    const draft = captionDrafts[i];
                    if (draft !== undefined && !draft.trim()) {
                      setCaptionError(null);
                      setCaptionDrafts((d) => {
                        const rest = { ...d };
                        delete rest[i];
                        return rest;
                      });
                    }
                  }}
                />
                {captionError && !caption.trim() && (
                  <span
                    className="text-[0.75rem] font-normal text-admin-danger"
                    role="alert"
                  >
                    {captionError}
                  </span>
                )}
              </label>
            </div>
          );
        })}
      </div>
      <div>
        <label className="inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-lg border border-admin-border bg-white px-3.75 py-2.25 font-admin-body text-[0.8125rem] font-bold text-admin-ink hover:border-admin-border-strong hover:bg-admin-subtle">
          <Plus size={14} aria-hidden="true" /> Add poster
          <span className="text-[0.6875rem] font-normal text-muted">
            max {MAX_IMAGE_LABEL}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              setUploadError(null);
              setPending({
                file: f,
                preview: URL.createObjectURL(f),
                caption: "",
                alt: f.name.replace(/\.[^.]+$/, ""),
              });
            }}
          />
        </label>
      </div>

      {pending && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[rgba(16,28,73,0.45)] p-4 backdrop-blur-[0.125rem]"
          onClick={closePending}
        >
          <div
            className="grid w-[min(26rem,100%)] gap-3 rounded-lg border border-admin-border bg-white p-4 text-left font-admin-body text-[0.875rem] leading-normal text-admin-ink shadow-[0_1.25rem_3.75rem_rgba(16,28,73,0.28)]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Add poster"
          >
            <strong className="text-[0.875rem]">Add poster</strong>
            <div className="grid place-items-center rounded-lg bg-admin-bg p-2">
              <img
                src={pending.preview}
                alt=""
                className="max-h-60 max-w-full object-contain"
              />
            </div>
            <label className="grid gap-1.25 text-[0.78125rem] font-semibold">
              <span>
                Caption <b className="text-admin-danger">*</b>
              </span>
              <input
                className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.75rem] font-normal text-admin-ink outline-none focus:border-admin-blue"
                placeholder="e.g. Find your people."
                value={pending.caption}
                autoFocus
                onChange={(e) => {
                  setPending({ ...pending, caption: e.target.value });
                  if (uploadError) setUploadError(null);
                }}
              />
            </label>
            <label className="grid gap-1.25 text-[0.78125rem] font-semibold">
              <span>Alt text</span>
              <input
                className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.75rem] font-normal text-admin-ink outline-none focus:border-admin-blue"
                value={pending.alt}
                onChange={(e) =>
                  setPending({ ...pending, alt: e.target.value })
                }
              />
            </label>
            {uploadError && (
              <UploadError
                message={uploadError}
                canRetry={isRetryableError(upload.error)}
                onRetry={() => failedUpload && submitPendingFor(failedUpload)}
                onDismiss={() => {
                  setUploadError(null);
                  setFailedUpload(null);
                }}
              />
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="cursor-pointer rounded-lg border border-admin-border bg-white px-3 py-1.5 font-admin-body text-[0.75rem] font-bold text-admin-ink hover:bg-admin-subtle"
                onClick={closePending}
              >
                Cancel
              </button>
              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-1.75 rounded-lg border-0 bg-navy px-3 py-1.5 font-admin-body text-[0.75rem] font-bold text-white hover:bg-[#1a2b66] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={upload.isPending || !pending.caption.trim()}
                onClick={() => void submitPending()}
              >
                <Upload size={13} aria-hidden="true" />{" "}
                {upload.isPending ? "Uploading…" : "Add poster"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
