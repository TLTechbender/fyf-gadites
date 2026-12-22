"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ExternalLink, FileText, Inbox, LogOut } from "lucide-react";
import type { EventEdition } from "@/content/schema";
import type { AdminUser } from "@/lib/auth";
import { cx } from "@/lib/utils";
import { apiFetch } from "@/lib/api/client";
import type { ReactNode } from "react";

export function AdminShell({
  user,
  editions,
  children,
}: {
  user: AdminUser;
  editions: EventEdition[];
  children: ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const currentEditionId =
    searchParams.get("edition") ??
    editions.find((e) => e.isLive)?.id ??
    editions[0]?.id ??
    "";

  const withEdition = (path: string) =>
    currentEditionId ? `${path}?edition=${currentEditionId}` : path;

  const signOut = async () => {
    await apiFetch("/api/signout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
    router.refresh();
  };

  const links = [
    { href: withEdition("/admin/content"), label: "Content", icon: FileText },
    { href: withEdition("/admin/submissions"), label: "Submissions", icon: Inbox },
  ];

  return (
    <div className="a-shell">
      <aside className="a-sidebar">
        <div className="a-brand">
          FYF <span>Admin</span>
        </div>

        <div className="a-edition">
          <span className="a-edition-label">Edition</span>
          <select
            className="a-select"
            value={currentEditionId}
            onChange={(e) => router.replace(`${pathname}?edition=${e.target.value}`)}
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

        <nav className="a-nav">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              className={cx("a-nav-link", pathname.startsWith(href.split("?")[0]) && "active")}
            >
              <Icon size={17} aria-hidden="true" />
              {label}
            </Link>
          ))}
          <a className="a-nav-link" href="/" target="_blank" rel="noreferrer">
            <ExternalLink size={17} aria-hidden="true" />
            View live site
          </a>
        </nav>

        <div className="a-sidebar-foot">
          <div className="a-user">
            <span className="a-avatar" aria-hidden="true">
              {user.email.slice(0, 1).toUpperCase()}
            </span>
            <span className="a-user-email" title={user.email}>
              {user.email}
            </span>
            <button type="button" className="a-icon-btn" onClick={signOut} title="Sign out">
              <LogOut size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
      <div className="a-main">{children}</div>
    </div>
  );
}
