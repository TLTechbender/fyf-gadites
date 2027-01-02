"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, FileText, Inbox, Loader2, LogOut } from "lucide-react";
import type { AdminUser } from "@/features/admin/lib/adminSession";
import { cx } from "@/shared/lib/pathUtils";
import { useAdminActions } from "@/features/admin/hooks/useAdminActions";
import { AdminShellSkeleton } from "./AdminShellSkeleton";

export function AdminShell({
  user,
  children,
}: {
  user: AdminUser;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const {
    editions,
    currentEditionId,
    selectEdition,
    signOut,
    editionsQuery,
    editionsBusy,
  } = useAdminActions();

  if (editionsQuery.isPending) return <AdminShellSkeleton />;

  const withEdition = (path: string) =>
    currentEditionId ? `${path}?edition=${currentEditionId}` : path;

  const editionSelect = (
    <div className="grid min-w-0 gap-1.25 px-1" aria-busy={editionsBusy}>
      <span className="flex items-center gap-1.5 pl-1.5 text-[0.625rem] font-extrabold tracking-[0.12em] text-muted uppercase">
        Edition
        {editionsBusy && (
          <Loader2
            size={11}
            aria-hidden="true"
            className="animate-spin text-admin-blue"
          />
        )}
      </span>
      <select
        className="w-full min-w-0 rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] text-admin-ink focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none disabled:cursor-wait disabled:opacity-60"
        value={currentEditionId}
        onChange={(e) => selectEdition(e.target.value)}
        disabled={editionsBusy}
        aria-label="Switch edition"
      >
        {editions.map((edition) => (
          <option key={edition.id} value={edition.id}>
            {edition.name}
            {edition.isLive ? " · Live" : ""}
          </option>
        ))}
      </select>
    </div>
  );

  const nav = (
    <nav className="flex flex-wrap gap-2 admin:grid admin:gap-0.75">
      <Link
        href={withEdition("/admin/content")}
        className={cx(
          "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[0.84375rem] font-semibold no-underline hover:bg-admin-subtle hover:text-admin-ink",
          pathname.startsWith("/admin/content")
            ? "bg-admin-blue-soft text-navy"
            : "text-muted",
        )}
      >
        <FileText size={17} aria-hidden="true" /> Content
      </Link>
      <Link
        href={withEdition("/admin/submissions")}
        className={cx(
          "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[0.84375rem] font-semibold no-underline hover:bg-admin-subtle hover:text-admin-ink",
          pathname.startsWith("/admin/submissions")
            ? "bg-admin-blue-soft text-navy"
            : "text-muted",
        )}
      >
        <Inbox size={17} aria-hidden="true" /> Submissions
      </Link>
      <a
        className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[0.84375rem] font-semibold text-muted no-underline hover:bg-admin-subtle hover:text-admin-ink"
        href="/"
        target="_blank"
        rel="noreferrer"
      >
        <ExternalLink size={17} aria-hidden="true" /> View live site
      </a>
    </nav>
  );

  const userFoot = (
    <div className="flex items-center gap-2.25 px-1.5 py-1">
      <span
        className="grid h-7.5 w-7.5 shrink-0 place-items-center rounded-full bg-navy text-[0.8125rem] font-extrabold text-yellow"
        aria-hidden="true"
      >
        {user.email.slice(0, 1).toUpperCase()}
      </span>
      <span
        className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-[0.75rem] text-muted"
        title={user.email}
      >
        {user.email}
      </span>
      <button
        type="button"
        className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink"
        onClick={signOut}
        title="Sign out"
      >
        <LogOut size={16} />
      </button>
    </div>
  );

  return (
    <div className="grid min-h-svh grid-cols-1 bg-admin-bg font-admin-body text-[0.875rem] leading-normal text-admin-ink admin:grid-cols-[14rem_minmax(0,1fr)]">
      <aside className="hidden flex-col gap-5 border-r border-admin-border bg-admin-surface pt-5 pb-3.5 pr-3.5 pl-3.5 admin:sticky admin:top-0 admin:flex admin:h-svh">
        <div className="px-2.5 font-admin-heading text-[1.5rem] font-black tracking-[0.02em] text-navy">
          FYF{" "}
          <span className="ml-1.5 font-admin-body text-[0.8125rem] font-bold tracking-[0.14em] text-admin-blue uppercase">
            Admin
          </span>
        </div>
        {editionSelect}
        {nav}
        <div className="mt-auto border-t border-admin-border pt-3">
          {userFoot}
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="flex flex-col gap-3 border-b border-admin-border bg-admin-surface p-4 admin:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="font-admin-heading text-[1.5rem] font-black tracking-[0.02em] text-navy">
              FYF{" "}
              <span className="ml-1.5 font-admin-body text-[0.8125rem] font-bold tracking-[0.14em] text-admin-blue uppercase">
                Admin
              </span>
            </div>
            <button
              type="button"
              className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink"
              onClick={signOut}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
          {editionSelect}
          <div className="flex flex-wrap gap-2">{nav}</div>
        </header>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
