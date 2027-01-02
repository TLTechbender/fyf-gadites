"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Download,
  ExternalLink,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { Poster } from "@/shared/content/siteContentSchema";

export function PosterLightbox({
  posters,
  index,
  onChange,
  onClose,
}: {
  posters: Poster[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const poster = posters[index];
  const count = posters.length;

  useEffect(() => {
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && count > 1)
        onChange((index - 1 + count) % count);
      if (e.key === "ArrowRight" && count > 1) onChange((index + 1) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, index, onChange, onClose]);

  if (!poster) return null;
  const downloadUrl = `/api/assets/download?url=${encodeURIComponent(poster.image.url)}`;

  return (
    <motion.div
      className="fixed inset-0 z-1000 grid place-items-center bg-[rgba(16,28,73,0.88)] p-6 font-body text-cream backdrop-blur-sm before:pointer-events-none before:absolute before:h-[min(47.5rem,90vw)] before:w-[min(47.5rem,90vw)] before:rounded-full before:bg-[radial-gradient(circle,rgba(255,217,40,0.22),transparent_65%)] before:content-['']"
      role="dialog"
      aria-modal="true"
      aria-label={poster.caption}
      onClick={onClose}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduced ? undefined : { opacity: 0 }}
      transition={{ duration: 0.22 }}
    >
      <motion.div
        className="relative z-1 flex max-h-[94svh] w-[min(53.75rem,100%)] flex-col gap-3.5"
        onClick={(e) => e.stopPropagation()}
        initial={reduced ? false : { opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reduced ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          ref={closeRef}
          type="button"
          className="absolute -top-11 right-0 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[rgba(255,255,255,0.35)] bg-[rgba(255,255,255,0.12)] text-white"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={20} />
        </button>
        <div className="relative grid min-h-0 place-items-center">
          {count > 1 && (
            <button
              type="button"
              className="absolute top-1/2 -left-3.5 z-2 grid h-10.5 w-10.5 cursor-pointer place-items-center rounded-full border border-[rgba(255,255,255,0.4)] bg-[rgba(16,28,73,0.75)] text-white transform-[translateY(-50%)]"
              aria-label="Previous poster"
              onClick={() => onChange((index - 1 + count) % count)}
            >
              <ChevronLeft size={24} />
            </button>
          )}
          <img
            src={poster.image.url}
            alt={poster.image.alt || poster.caption}
            className="max-h-[72svh] max-w-full rounded-lg border-8 border-cream object-contain shadow-[0_1.5rem_3.75rem_rgba(0,0,0,0.45)]"
          />
          {count > 1 && (
            <button
              type="button"
              className="absolute top-1/2 -right-3.5 z-2 grid h-10.5 w-10.5 cursor-pointer place-items-center rounded-full border border-[rgba(255,255,255,0.4)] bg-[rgba(16,28,73,0.75)] text-white transform-[translateY(-50%)]"
              aria-label="Next poster"
              onClick={() => onChange((index + 1) % count)}
            >
              <ChevronRight size={24} />
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[rgba(255,255,255,0.18)] bg-[rgba(255,254,249,0.1)] px-4.5 py-3.5">
          <div className="flex items-baseline gap-2.5">
            <strong className="font-heading text-[1.375rem] uppercase text-yellow">
              {poster.caption}
            </strong>
            {count > 1 && (
              <span className="text-[0.75rem] opacity-70">
                {index + 1} / {count}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              className="inline-flex items-center gap-1.75 rounded-lg border border-yellow bg-yellow px-3.5 py-2.25 text-[0.75rem] font-extrabold text-navy no-underline hover:bg-[#ffe66b]"
              href={downloadUrl}
              download
            >
              <Download size={15} /> Download
            </a>
            <a
              className="inline-flex items-center gap-1.75 rounded-lg border border-[rgba(255,254,249,0.45)] px-3.5 py-2.25 text-[0.75rem] font-extrabold text-cream no-underline hover:bg-[rgba(255,255,255,0.14)]"
              href={poster.image.url}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={15} /> Open in new tab
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
