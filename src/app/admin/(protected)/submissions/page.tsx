"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Copy, Download, Inbox, Search, X } from "lucide-react";
import type { Registration } from "@/shared/content/siteContentSchema";
import { useAdminActions } from "@/features/admin/hooks/useAdminActions";

function formatDate(value: string): string {
  try {
    return new Date(value).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return value;
  }
}

function cellValue(row: Registration, key: string): unknown {
  return row.answers?.[key] ?? "";
}

export default function SubmissionsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const reduced = useReducedMotion();
  const editionFilter = searchParams.get("edition") ?? "";

  const {
    editions,
    submissionsQuery,
    search,
    setSearch,
    rows,
    filtered,
    questionKeys,
    labelFor,
    previewKeys,
    editionName,
    exportCsv,
  } = useAdminActions(editionFilter || undefined);
  const [selected, setSelected] = useState<Registration | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // Clipboard can be unavailable; the text stays selectable.
    }
  };

  return (
    <div className="flex min-h-svh min-w-0 flex-col gap-3.5 p-5 font-admin-body text-[0.875rem] leading-normal text-admin-ink admin:p-6">
      <header className="flex flex-wrap items-center gap-3.5">
        <div className="mr-auto flex items-center gap-2.5">
          <h1 className="m-0 font-admin-heading text-[2rem] font-extrabold tracking-[0.01em] text-navy uppercase">
            Submissions
          </h1>
          <span className="rounded-full bg-admin-subtle px-2.25 py-0.5 text-[0.75rem] font-bold text-muted">
            {rows.length}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-lg border border-transparent bg-navy px-3.75 py-2.25 font-admin-body text-[0.8125rem] font-bold text-white hover:bg-[#1a2b66] disabled:cursor-not-allowed disabled:opacity-50"
            onClick={exportCsv}
            disabled={!filtered.length}
          >
            <Download size={15} aria-hidden="true" /> Export CSV
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex w-full min-w-0 flex-1 max-w-105 items-center gap-2 rounded-lg border border-admin-border bg-white px-2.75 text-muted admin:w-auto">
          <Search size={15} aria-hidden="true" />
          <input
            className="flex-1 border-0 bg-transparent py-2.25 font-admin-body text-[0.8125rem] text-admin-ink outline-none"
            placeholder="Search answers…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search submissions"
          />
        </div>
        <select
          className="w-auto min-w-42.5 rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
          value={editionFilter}
          onChange={(e) =>
            router.replace(
              e.target.value
                ? `/admin/submissions?edition=${e.target.value}`
                : "/admin/submissions",
            )
          }
          aria-label="Filter by edition"
        >
          <option value="">All editions</option>
          {editions.map((edition) => (
            <option key={edition.id} value={edition.id}>
              {edition.name}
            </option>
          ))}
        </select>
      </div>

      {submissionsQuery.error instanceof Error && (
        <p className="m-0 text-[0.8125rem] text-admin-danger" role="alert">
          {submissionsQuery.error.message}
        </p>
      )}

      <div className="overflow-auto rounded-xl border border-admin-border bg-admin-surface">
        {submissionsQuery.isLoading ? (
          <p className="py-7 text-center text-muted">Loading submissions…</p>
        ) : filtered.length === 0 ? (
          <div className="grid place-items-center gap-1.5 px-5 py-13.5 text-center text-muted">
            <Inbox size={26} aria-hidden="true" />
            <p className="m-0 font-semibold text-admin-ink">
              {rows.length
                ? "Nothing matches your search."
                : "No submissions yet."}
            </p>
            <span className="text-[0.75rem] text-muted">
              Registrations from the public form will appear here.
            </span>
          </div>
        ) : (
          <table className="w-full border-collapse text-[0.8125rem]">
            <thead>
              <tr>
                {previewKeys.map((key) => (
                  <th
                    key={key}
                    className="border-b border-admin-border bg-admin-paper px-3.5 py-2.75 text-left text-[0.6875rem] font-extrabold tracking-[0.06em] text-muted uppercase whitespace-nowrap"
                  >
                    {labelFor(key)}
                  </th>
                ))}
                <th className="border-b border-admin-border bg-admin-paper px-3.5 py-2.75 text-left text-[0.6875rem] font-extrabold tracking-[0.06em] text-muted uppercase whitespace-nowrap">
                  Edition
                </th>
                <th className="border-b border-admin-border bg-admin-paper px-3.5 py-2.75 text-left text-[0.6875rem] font-extrabold tracking-[0.06em] text-muted uppercase whitespace-nowrap">
                  Submitted
                </th>
              </tr>
            </thead>
            <tbody className="[&>tr:last-child>td]:border-b-0">
              {filtered.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => setSelected(row)}
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && setSelected(row)}
                  className="cursor-pointer hover:bg-admin-hover"
                >
                  {previewKeys.map((key) => (
                    <td
                      key={key}
                      className="border-b border-admin-line px-3.5 py-3 align-top"
                    >
                      {String(cellValue(row, key) || "—")}
                    </td>
                  ))}
                  <td className="border-b border-admin-line px-3.5 py-3 align-top">
                    {editionName(row.event_id)}
                  </td>
                  <td className="border-b border-admin-line px-3.5 py-3 align-top">
                    {formatDate(row.submitted_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-50 bg-[rgba(16,28,73,0.32)]"
            onClick={() => setSelected(null)}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <motion.aside
              className="fixed top-0 right-0 flex h-svh w-[min(28.75rem,100%)] flex-col border-l border-admin-border bg-white shadow-[-1.25rem_0_3.75rem_rgba(16,28,73,0.18)]"
              role="dialog"
              aria-modal="true"
              aria-label={`Submission from ${String(selected.answers.full_name ?? selected.answers.nickname ?? "Applicant")}`}
              onClick={(e) => e.stopPropagation()}
              initial={reduced ? false : { x: 24, opacity: 0.6 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduced ? undefined : { x: 24, opacity: 0.6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <header className="flex items-start justify-between gap-3 border-b border-admin-border px-5 py-4.5">
                <div>
                  <h2 className="m-0 mb-0.75 text-[1.125rem]">
                    {String(
                      selected.answers.full_name ??
                        selected.answers.nickname ??
                        "Submission",
                    )}
                  </h2>
                  <span className="text-[0.75rem] text-muted">
                    {editionName(selected.event_id)}
                  </span>
                </div>
                <button
                  type="button"
                  className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink"
                  onClick={() => setSelected(null)}
                  aria-label="Close submission"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </header>
              <dl className="m-0 grid gap-3 overflow-y-auto px-5 pt-2 pb-6">
                {[
                  ...new Set([
                    ...questionKeys,
                    ...Object.keys(selected.answers ?? {}),
                  ]),
                ].map((key) => (
                  <div
                    key={key}
                    className="grid gap-0.75 border-b border-admin-line py-3"
                  >
                    <dt className="text-[0.65625rem] font-extrabold tracking-[0.08em] text-muted uppercase">
                      {labelFor(key)}
                    </dt>
                    <dd className="wrap-anywhere m-0 flex items-center gap-2 text-[0.84375rem]">
                      {String(selected.answers?.[key] ?? "—")}
                      {(key === "whatsapp" ||
                        key.toLowerCase().includes("phone")) && (
                        <button
                          type="button"
                          className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink"
                          title="Copy number"
                          onClick={() =>
                            copy(String(selected.answers?.[key] ?? ""))
                          }
                        >
                          {copied === String(selected.answers?.[key] ?? "") ? (
                            <Check size={14} />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                      )}
                    </dd>
                  </div>
                ))}
                <div className="grid gap-0.75 border-b border-admin-line py-3">
                  <dt className="text-[0.65625rem] font-extrabold tracking-[0.08em] text-muted uppercase">
                    Consent
                  </dt>
                  <dd className="m-0 flex items-center gap-2 text-[0.84375rem]">
                    {String(selected.consent)}
                  </dd>
                </div>
                <div className="grid gap-0.75 border-b border-admin-line py-3">
                  <dt className="text-[0.65625rem] font-extrabold tracking-[0.08em] text-muted uppercase">
                    Submitted
                  </dt>
                  <dd className="m-0 flex items-center gap-2 text-[0.84375rem]">
                    {formatDate(selected.submitted_at)}
                  </dd>
                </div>
              </dl>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
