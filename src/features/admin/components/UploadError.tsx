"use client";

import { RotateCw, X } from "lucide-react";

export function UploadError({
  message,
  onRetry,
  onDismiss,
  canRetry = true,
}: {
  message: string;
  onRetry: () => void;
  onDismiss: () => void;
  canRetry?: boolean;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-2 rounded-md border border-[#eec6cc] bg-admin-danger-soft px-2.5 py-2 text-[0.75rem] font-semibold text-[#a12232]"
    >
      <span className="min-w-0 flex-1">{message}</span>
      {canRetry && (
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#eec6cc] bg-white px-2.5 py-0.5 text-[0.6875rem] font-extrabold text-[#a12232] hover:bg-[#fff5c4]"
          onClick={onRetry}
        >
          <RotateCw size={11} aria-hidden="true" /> Retry
        </button>
      )}
      <button
        type="button"
        className="grid h-5 w-5 cursor-pointer place-items-center rounded-full text-[#a12232] hover:bg-white"
        onClick={onDismiss}
        aria-label="Dismiss upload error"
      >
        <X size={12} aria-hidden="true" />
      </button>
    </div>
  );
}
