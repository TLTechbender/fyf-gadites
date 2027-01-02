"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import type { ImageRef } from "@/shared/content/siteContentSchema";
import { useUploadImage } from "@/features/admin/hooks/useAdminActions";
import {
  describeActionError,
  isRetryableError,
} from "@/shared/lib/actionErrors";
import { MAX_IMAGE_LABEL } from "@/shared/lib/uploadLimits";
import { UploadError } from "./UploadError";

export function ImageField({
  label,
  image,
  onChange,
}: {
  label: string;
  image: ImageRef;
  onChange: (image: ImageRef) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const upload = useUploadImage();
  const [error, setError] = useState<string | null>(null);
  const [failedFile, setFailedFile] = useState<File | null>(null);

  const uploadImage = (file: File) => {
    setError(null);
    setFailedFile(null);
    const original = image;
    upload
      .mutateAsync({
        file,
        onOptimistic: (preview) =>
          onChange({
            ...original,
            url: preview.url,
            path: "",
            width: preview.width,
            height: preview.height,
          }),
        onRollback: () => onChange(original),
      })
      .then((data) =>
        onChange({
          ...original,
          url: data.url,
          path: data.path,
          width: data.width,
          height: data.height,
        }),
      )
      .catch((e) => {
        setFailedFile(file);
        setError(describeActionError(e, "Upload image"));
      });
  };

  return (
    <div className="grid gap-2 rounded-[0.625rem] border border-dashed border-admin-border-strong p-3">
      <span className="mb-1.5 block text-[0.78125rem] font-semibold">
        {label}
      </span>
      <div className="flex items-center gap-3">
        <span className="grid h-15 w-19 shrink-0 place-items-center overflow-hidden rounded-[0.4375rem] border border-admin-border bg-admin-subtle">
          <img
            src={image.url}
            alt=""
            className="max-h-full max-w-full object-contain"
          />
        </span>
        <div className="grid justify-items-start gap-1.5">
          <span className="text-[0.75rem] text-muted">
            {image.width} × {image.height}px
            {image.path ? " · uploaded" : " · placeholder"}
          </span>
          <button
            type="button"
            className="inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-lg border border-admin-border bg-white px-2.75 py-1.5 font-admin-body text-[0.75rem] font-bold text-admin-ink hover:bg-admin-subtle hover:border-admin-border-strong disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => fileRef.current?.click()}
            disabled={upload.isPending}
          >
            <Upload size={13} aria-hidden="true" />{" "}
            {upload.isPending ? "Uploading…" : "Replace"}
          </button>
          <span className="text-[0.6875rem] text-muted">
            JPEG, PNG, WebP or SVG · max {MAX_IMAGE_LABEL}
          </span>
        </div>
      </div>
      {error && (
        <UploadError
          message={error}
          canRetry={isRetryableError(upload.error)}
          onRetry={() => failedFile && uploadImage(failedFile)}
          onDismiss={() => {
            setError(null);
            setFailedFile(null);
          }}
        />
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) uploadImage(file);
        }}
      />
      <label className="mt-1 grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
        <span>Alt text</span>
        <input
          className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
          value={image.alt}
          onChange={(e) => onChange({ ...image, alt: e.target.value })}
        />
      </label>
    </div>
  );
}
