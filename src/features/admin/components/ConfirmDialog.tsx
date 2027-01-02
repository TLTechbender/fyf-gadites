"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

export type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel: string;
  tone?: "default" | "danger";
  onConfirm: () => void;
};

export function ConfirmDialog({
  confirm,
  onCancel,
}: {
  confirm: ConfirmOptions | null;
  onCancel: () => void;
}) {
  const reduced = useReducedMotion();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!confirm) return;
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirm, onCancel]);

  return (
    <AnimatePresence>
      {confirm && (
        <motion.div
          className="fixed inset-0 z-55 grid place-items-center bg-[rgba(16,28,73,0.4)] p-5 backdrop-blur-[0.125rem]"
          onClick={onCancel}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <motion.div
            className="grid w-[min(27.5rem,100%)] gap-3.5 rounded-2xl border border-admin-border bg-white p-5.5 font-admin-body text-[0.875rem] leading-normal text-admin-ink shadow-[0_1.875rem_5rem_rgba(16,28,73,0.35)]"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-message"
            onClick={(e) => e.stopPropagation()}
            initial={reduced ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.18 }}
          >
            <header className="flex items-start justify-between gap-3">
              <h2
                id="confirm-title"
                className="m-0 text-[1.125rem] font-bold text-navy"
              >
                {confirm.title}
              </h2>
              <button
                ref={cancelRef}
                type="button"
                className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink"
                onClick={onCancel}
                aria-label="Cancel"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </header>
            <p id="confirm-message" className="m-0 text-muted">
              {confirm.message}
            </p>
            <footer className="flex justify-end gap-2">
              <button
                type="button"
                className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-admin-border bg-white px-3.75 py-2.25 font-admin-body text-[0.8125rem] font-bold text-admin-ink hover:border-admin-border-strong hover:bg-admin-subtle"
                onClick={onCancel}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`inline-flex cursor-pointer items-center justify-center rounded-lg border border-transparent px-3.75 py-2.25 font-admin-body text-[0.8125rem] font-bold text-white ${confirm.tone === "danger" ? "bg-admin-danger hover:bg-[#93202d]" : "bg-navy hover:bg-[#1a2b66]"}`}
                onClick={() => {
                  onCancel();
                  confirm.onConfirm();
                }}
              >
                {confirm.confirmLabel}
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
