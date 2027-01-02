"use client";

import { motion, useReducedMotion } from "framer-motion";

function Bar({ className }: { className: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.span
      className={`block rounded-[0.4375rem] bg-[#e9edf2] ${className}`}
      animate={reduced ? undefined : { opacity: [0.55, 0.9, 0.55] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

export function AdminShellSkeleton() {
  return (
    <div
      className="grid min-h-svh grid-cols-1 bg-admin-bg font-admin-body text-admin-ink admin:grid-cols-[14rem_minmax(0,1fr)]"
      aria-busy="true"
      aria-label="Loading admin"
    >
      <aside className="hidden flex-col gap-5 border-r border-admin-border bg-admin-surface pt-5 pb-3.5 pr-3.5 pl-3.5 admin:sticky admin:top-0 admin:flex admin:h-svh">
        <Bar className="h-7.5 w-24" />
        <div className="grid gap-1.25 px-1">
          <Bar className="h-2.5 w-14" />
          <Bar className="h-8.5 w-full" />
        </div>
        <nav className="grid gap-0.75">
          <Bar className="h-8.5 w-full" />
          <Bar className="h-8.5 w-full" />
          <Bar className="h-8.5 w-full" />
        </nav>
        <div className="mt-auto border-t border-admin-border pt-3">
          <Bar className="h-8.5 w-full" />
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <div className="flex items-center justify-between border-b border-admin-border bg-admin-surface p-4 admin:hidden">
          <Bar className="h-7.5 w-24" />
          <Bar className="h-8 w-8" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3.5 p-5 admin:p-6">
          <div className="flex items-center justify-between gap-3.5">
            <Bar className="h-8 w-44" />
            <Bar className="h-8.5 w-28" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Bar className="h-9 w-48" />
            <Bar className="h-9 w-20" />
          </div>
          <div className="grid min-h-105 grid-cols-1 gap-4 admin:grid-cols-[minmax(20.625rem,26.25rem)_minmax(0,1fr)]">
            <Bar className="h-full min-h-105" />
            <Bar className="hidden h-full min-h-105 admin:block" />
          </div>
        </div>
      </div>
    </div>
  );
}
