"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Compass,
  GraduationCap,
  Plus,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import type { Poster, SiteContent } from "@/shared/content/siteContentSchema";
import { useUploadImage } from "@/features/admin/hooks/useAdminActions";
import {
  describeActionError,
  isRetryableError,
} from "@/shared/lib/actionErrors";
import { MAX_IMAGE_LABEL } from "@/shared/lib/uploadLimits";
import { UploadError } from "@/features/admin/components/UploadError";
import { EditableText } from "./editable";
import { useEdit } from "@/features/preview/lib/editContext";
import { PosterLightbox } from "@/features/landing/components/PosterLightbox";

const featureIcons = {
  users: Users,
  compass: Compass,
  "graduation-cap": GraduationCap,
} as const;

const featureCards = [
  "relative overflow-hidden rounded-xl bg-[#eaf5ff] p-[1.75rem_1.6875rem_1.9375rem] [transition:transform_0.25s] hover:transform-[translateY(-0.3125rem)] max-laptop:p-[1.5rem_1.25rem] max-tablet:p-[1.25rem_1rem] max-phone:min-h-41.25 max-phone:p-[1.4375rem_1.5rem]",
  "relative overflow-hidden rounded-xl bg-[#fff5c4] p-[1.75rem_1.6875rem_1.9375rem] transform-[rotate(-1.5deg)] [transition:transform_0.25s] hover:transform-[rotate(0deg)_translateY(-0.3125rem)] max-laptop:p-[1.5rem_1.25rem] max-tablet:p-[1.25rem_1rem] max-phone:min-h-41.25 max-phone:p-[1.4375rem_1.5rem] max-phone:transform-[rotate(-1deg)]",
  "relative overflow-hidden rounded-xl bg-admin-teal-soft p-[1.75rem_1.6875rem_1.9375rem] [transition:transform_0.25s] hover:transform-[translateY(-0.3125rem)] max-laptop:p-[1.5rem_1.25rem] max-tablet:p-[1.25rem_1rem] max-phone:min-h-41.25 max-phone:p-[1.4375rem_1.5rem]",
] as const;

const containerClass =
  "mx-auto w-[min(73.75rem,100%-6rem)] max-laptop:w-[calc(100%-4rem)] max-tablet:w-[calc(100%-2.75rem)] max-phone:w-[calc(100%-2.5rem)]";

export function About({ content }: { content: SiteContent }) {
  const { about } = content;
  return (
    <section
      className={`${containerClass} py-22.5 max-tablet:py-16.25 max-phone:py-13.75`}
      id="about"
    >
      <div className="mb-9.5 grid grid-cols-[1.3fr_1fr] items-end gap-16.25 max-tablet:gap-7.5 max-phone:mb-6.75 max-phone:grid-cols-1 max-phone:gap-5">
        <div>
          <span className="flex items-center gap-2.25 text-[0.5625rem] font-extrabold tracking-[0.090625rem] text-[#0869ad] max-tablet:text-[0.5rem] max-tablet:tracking-[0.05625rem] max-phone:text-[0.48125rem] max-phone:tracking-[0.0625rem]">
            <EditableText fieldKey="about.eyebrow" value={about.eyebrow} />
          </span>
          <h2 className="mt-3.75 text-[2.75rem] leading-[1.13] font-extrabold tracking-[-0.1125rem] max-tablet:text-[2.25rem] max-phone:mt-3.25 max-phone:text-[2.1875rem] max-phone:tracking-[-0.08125rem]">
            <EditableText
              fieldKey="about.headingLines.0"
              value={about.headingLines[0]}
              className="text-[#098b83]"
            />
            <br />
            <span className="text-[#098b83]">
              <EditableText
                fieldKey="about.headingLines.1"
                value={about.headingLines[1]}
              />
            </span>
          </h2>
        </div>
        <p className="pb-0.75 text-[0.8125rem] leading-[1.9] text-[#62687b] max-tablet:text-[0.75rem] max-phone:text-[0.75rem] max-phone:leading-[1.9]">
          <EditableText
            fieldKey="about.paragraph"
            value={about.paragraph}
            multiline
          />
        </p>
      </div>
      <div className="grid grid-cols-[1fr_1.08fr_1fr] gap-4.5 max-tablet:gap-3.25 max-phone:grid-cols-1 max-phone:gap-3.5">
        {about.features.map((feature, i) => {
          const Icon = featureIcons[feature.icon];
          return (
            <article className={featureCards[i % featureCards.length]} key={i}>
              <div className="mb-7.25 flex items-center justify-between max-tablet:mb-5 max-phone:mb-3.5">
                <Icon
                  size={28}
                  aria-hidden="true"
                  className="max-phone:h-6.25 max-phone:w-6.25"
                />
                <span
                  className="font-heading text-[1.875rem] font-semibold opacity-27 max-phone:text-[1.625rem]"
                  aria-hidden="true"
                >
                  <EditableText
                    fieldKey={`about.features.${i}.number`}
                    value={feature.number}
                  />
                </span>
              </div>
              <h3 className="text-[1.125rem] font-extrabold tracking-[-0.0375rem] max-laptop:text-[1rem] max-tablet:text-[1rem] max-tablet:leading-[1.3] max-phone:text-[1.125rem]">
                <EditableText
                  fieldKey={`about.features.${i}.title`}
                  value={feature.title}
                />
              </h3>
              <p className="mt-2.75 max-w-60 pb-4.75 text-[0.75rem] leading-[1.8] text-[#515d6b] max-tablet:text-[0.6875rem] max-phone:mt-2.25 max-phone:max-w-[90%] max-phone:pb-1.5 max-phone:text-[0.75rem]">
                <EditableText
                  fieldKey={`about.features.${i}.description`}
                  value={feature.description}
                  multiline
                />
              </p>
              <ArrowUpRight
                size={23}
                className="absolute right-5.75 bottom-5.25 max-phone:right-4.5 max-phone:bottom-4.25"
                aria-hidden="true"
              />
            </article>
          );
        })}
      </div>
    </section>
  );
}

type PendingPoster = {
  file: File;
  preview: string;
  caption: string;
  alt: string;
  replacingIndex: number | null;
};

export function Gallery({ content }: { content: SiteContent }) {
  const { gallery } = content;
  const { editMode, updateField } = useEdit();
  const upload = useUploadImage();
  const [active, setActive] = useState<number | null>(null);
  const [pending, setPending] = useState<PendingPoster | null>(null);
  const [captionError, setCaptionError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [failedUpload, setFailedUpload] = useState<PendingPoster | null>(null);

  const closePending = () => {
    if (pending) URL.revokeObjectURL(pending.preview);
    setPending(null);
    setCaptionError(null);
    setError(null);
  };

  const pickFile = (
    file: File,
    replacingIndex: number | null,
    poster?: Poster,
  ) => {
    setError(null);
    setCaptionError(null);
    setPending({
      file,
      preview: URL.createObjectURL(file),
      caption: replacingIndex === null ? "" : (poster?.caption ?? ""),
      alt:
        replacingIndex === null
          ? file.name.replace(/\.[^.]+$/, "")
          : (poster?.image.alt ?? ""),
      replacingIndex,
    });
  };

  const submitPendingFor = (current: PendingPoster) => {
    const caption = current.caption.trim();
    if (!caption) {
      setCaptionError("A caption is required before adding this poster.");
      return;
    }
    setError(null);
    setFailedUpload(null);
    const original = gallery.posters;
    const alt = current.alt.trim() || caption;
    const applyPoster = (next: Poster) => {
      if (current.replacingIndex === null)
        updateField("gallery.posters", [...original, next]);
      else
        updateField(
          "gallery.posters",
          original.map((p, i) => (i === current.replacingIndex ? next : p)),
        );
    };
    upload
      .mutateAsync({
        file: current.file,
        onOptimistic: (preview) =>
          applyPoster({
            image: {
              url: preview.url,
              path: "",
              alt,
              width: preview.width,
              height: preview.height,
            },
            caption,
          }),
        onRollback: () => updateField("gallery.posters", original),
      })
      .then(({ url, path, width, height }) => {
        applyPoster({ image: { url, path, alt, width, height }, caption });
        closePending();
      })
      .catch((e) => {
        setFailedUpload(current);
        setError(describeActionError(e, "Upload image"));
      });
  };

  const submitPending = () => {
    if (pending) submitPendingFor(pending);
  };

  const addCardIndex = gallery.posters.length + 1;

  // Render into the admin window when embedded in the preview iframe so the
  // modal covers the whole screen instead of being clipped to the iframe.
  const portalTarget =
    typeof document === "undefined"
      ? null
      : window.parent !== window
        ? window.parent.document.body
        : document.body;

  return (
    <section
      className="bg-[#f3f5f7] py-18.75 max-tablet:py-15 max-phone:py-12.5"
      id="gallery"
    >
      <div className={containerClass}>
        <div className="mb-8.25 flex items-end justify-between gap-6.25 max-phone:mb-6.25 max-phone:block">
          <div>
            <span className="flex items-center gap-2.25 text-[0.5625rem] font-extrabold tracking-[0.090625rem] text-[#0869ad] max-tablet:text-[0.5rem] max-tablet:tracking-[0.05625rem] max-phone:text-[0.48125rem] max-phone:tracking-[0.0625rem]">
              <EditableText
                fieldKey="gallery.eyebrow"
                value={gallery.eyebrow}
              />
            </span>
            <h2 className="mt-3.5 text-[2.25rem] leading-[1.13] font-extrabold tracking-[-0.1125rem] max-tablet:text-[1.9375rem] max-phone:text-[2rem] max-phone:tracking-[-0.08125rem]">
              <EditableText
                fieldKey="gallery.headingLines.0"
                value={gallery.headingLines[0]}
              />
              <br />
              <EditableText
                fieldKey="gallery.headingLines.1"
                value={gallery.headingLines[1]}
              />
            </h2>
          </div>
          <p className="text-[0.75rem] leading-[1.9] text-[#62687b] max-phone:mt-4.25 max-phone:text-[0.6875rem]">
            <EditableText
              fieldKey="gallery.paragraphLine1"
              value={gallery.paragraphLine1}
            />
            <br />
            <EditableText
              fieldKey="gallery.paragraphLine2"
              value={gallery.paragraphLine2}
            />
          </p>
        </div>
        <div className="grid grid-cols-3 gap-5.5 max-tablet:gap-3.75 max-phone:-mr-5 max-phone:flex max-phone:gap-3.75 max-phone:overflow-x-auto max-phone:pr-5 max-phone:pb-3.5 max-phone:snap-x max-phone:snap-mandatory">
          {gallery.posters.map((poster, i) => (
            <div
              className={`group relative rounded-[0.625rem] bg-white p-2 shadow-[0_0.1875rem_0.5625rem_#101c4908] [transition:transform_0.25s] hover:transform-[translateY(-0.3125rem)] max-phone:flex-[0_0_80%] max-phone:snap-start ${i === 3 ? " col-start-1 col-end-2" : i === 4 ? " col-start-2 col-end-3" : ""}`}
              key={i}
            >
              {editMode ? (
                <div className="relative">
                  <img
                    src={poster.image.url}
                    alt={poster.image.alt || poster.caption}
                    loading="lazy"
                    className="aspect-4/5 h-auto w-full rounded-md bg-[#e3ecf1] object-contain"
                  />
                  <button
                    type="button"
                    className="absolute top-3.5 right-3.5 z-6 grid h-7.5 w-7.5 cursor-pointer place-items-center rounded-full border-0 bg-admin-danger p-0 text-white opacity-0 shadow-[0_0.25rem_0.75rem_rgba(16,28,73,0.3)] [transition:opacity_0.15s_ease] group-hover:opacity-100 focus-visible:opacity-100"
                    title="Delete poster"
                    onClick={() =>
                      updateField(
                        "gallery.posters",
                        gallery.posters.filter((_, j) => j !== i),
                      )
                    }
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="absolute right-3.5 bottom-3.5 z-6 inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-navy px-3 py-1.5 font-body text-[0.625rem] font-bold text-white opacity-0 shadow-[0_0.25rem_0.75rem_rgba(16,28,73,0.3)] [transition:opacity_0.15s_ease] group-hover:opacity-100 focus-visible:opacity-100"
                    title="Replace poster"
                    onClick={() => {
                      const input = document.createElement("input");
                      input.type = "file";
                      input.accept =
                        "image/jpeg,image/png,image/webp,image/svg+xml";
                      input.onchange = () => {
                        const f = input.files?.[0];
                        if (f) pickFile(f, i, poster);
                      };
                      input.click();
                    }}
                  >
                    <Upload size={12} aria-hidden="true" /> Replace
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="block w-full cursor-zoom-in border-0 bg-transparent p-0"
                  onClick={() => setActive(i)}
                  aria-label={`View ${poster.caption}`}
                >
                  <img
                    src={poster.image.url}
                    alt={poster.image.alt || poster.caption}
                    loading="lazy"
                    className="aspect-4/5 h-auto w-full rounded-md bg-[#e3ecf1] object-contain"
                  />
                </button>
              )}
              <div className="flex items-center justify-between gap-2.5 px-2.25 pt-4 pb-2.5 text-[0.75rem] font-bold max-tablet:px-1.25 max-tablet:py-3 max-tablet:text-[0.625rem] max-phone:px-1.75 max-phone:pt-4 max-phone:pb-2.75 max-phone:text-[0.75rem]">
                <EditableText
                  fieldKey={`gallery.posters.${i}.caption`}
                  value={poster.caption}
                />
                {!editMode && <ArrowUpRight size={19} aria-hidden="true" />}
              </div>
            </div>
          ))}

          {editMode && (
            <label
              className={`group grid min-h-75 cursor-pointer place-items-center rounded-[0.625rem] border-2 border-dashed border-[rgba(16,28,73,0.28)] bg-[#f4f8fc] p-2 shadow-[0_0.1875rem_0.5625rem_#101c4908] [transition:border-color_0.2s_ease,background_0.2s_ease,transform_0.25s_ease] hover:border-blue hover:bg-admin-blue-soft hover:transform-[translateY(-0.3125rem)] max-phone:flex-[0_0_80%] max-phone:snap-start ${addCardIndex === 4 ? " col-start-1 col-end-2" : addCardIndex === 5 ? " col-start-2 col-end-3" : ""}`}
            >
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) pickFile(f, null);
                }}
              />
              <span className="grid justify-items-center gap-2 p-5 text-center text-navy">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-yellow text-navy">
                  {upload.isPending ? <Plus size={28} /> : <Upload size={28} />}
                </span>
                <strong>
                  {upload.isPending ? "Uploading…" : "Upload poster"}
                </strong>
                <span>JPEG, PNG, WebP or SVG · max {MAX_IMAGE_LABEL}</span>
                {error && (
                  <UploadError
                    message={error}
                    canRetry={isRetryableError(upload.error)}
                    onRetry={() =>
                      failedUpload && submitPendingFor(failedUpload)
                    }
                    onDismiss={() => {
                      setError(null);
                      setFailedUpload(null);
                    }}
                  />
                )}
              </span>
            </label>
          )}
        </div>
        <p className="mt-5.75 flex items-center justify-center gap-1.25 text-[0.625rem] text-muted max-phone:mt-2.5 max-phone:text-[0.5625rem]">
          <EditableText fieldKey="gallery.note" value={gallery.note} />
          <ArrowUpRight size={13} aria-hidden="true" />
        </p>
      </div>
      {active !== null && !editMode && (
        <PosterLightbox
          posters={gallery.posters}
          index={active}
          onChange={setActive}
          onClose={() => setActive(null)}
        />
      )}
      {pending &&
        portalTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-9999 grid place-items-center bg-[rgba(16,28,73,0.45)] p-4 backdrop-blur-[0.125rem]"
            onClick={closePending}
          >
            <div
              className="grid w-[min(26rem,100%)] gap-3 rounded-lg border border-admin-border bg-white p-4 text-left font-body text-admin-ink shadow-[0_1.25rem_3.75rem_rgba(16,28,73,0.28)]"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={
                pending.replacingIndex === null
                  ? "Add poster"
                  : "Replace poster"
              }
            >
              <strong className="text-[0.875rem]">
                {pending.replacingIndex === null
                  ? "Add poster"
                  : "Replace poster"}
              </strong>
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
                  className="w-full rounded-lg border border-[#dde3ec] px-2.5 py-2 font-body text-[0.75rem] font-normal text-admin-ink outline-none focus:border-admin-blue"
                  placeholder="e.g. Find your people."
                  value={pending.caption}
                  autoFocus
                  onChange={(e) => {
                    setPending({ ...pending, caption: e.target.value });
                    if (captionError) setCaptionError(null);
                  }}
                />
                {captionError && (
                  <span
                    className="text-[0.75rem] font-normal text-admin-danger"
                    role="alert"
                  >
                    {captionError}
                  </span>
                )}
              </label>
              <label className="grid gap-1.25 text-[0.78125rem] font-semibold">
                <span>Alt text</span>
                <input
                  className="w-full rounded-lg border border-[#dde3ec] px-2.5 py-2 font-body text-[0.75rem] font-normal text-admin-ink outline-none focus:border-admin-blue"
                  value={pending.alt}
                  onChange={(e) =>
                    setPending({ ...pending, alt: e.target.value })
                  }
                />
              </label>
              {error && (
                <UploadError
                  message={error}
                  canRetry={isRetryableError(upload.error)}
                  onRetry={() => failedUpload && submitPendingFor(failedUpload)}
                  onDismiss={() => {
                    setError(null);
                    setFailedUpload(null);
                  }}
                />
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="cursor-pointer rounded-lg border border-admin-border bg-white px-3 py-1.5 font-body text-[0.75rem] font-bold text-admin-ink hover:bg-admin-subtle"
                  onClick={closePending}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="cursor-pointer rounded-lg border-0 bg-navy px-3 py-1.5 font-body text-[0.75rem] font-bold text-white hover:bg-[#1a2b66] disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={upload.isPending || !pending.caption.trim()}
                  onClick={() => void submitPending()}
                >
                  {upload.isPending
                    ? "Uploading…"
                    : pending.replacingIndex === null
                      ? "Add poster"
                      : "Replace poster"}
                </button>
              </div>
            </div>
          </div>,
          portalTarget,
        )}
    </section>
  );
}
