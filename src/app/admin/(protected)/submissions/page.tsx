"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Copy, Download, Inbox, Search, X } from "lucide-react";
import type { EventEdition, Registration } from "@/content/schema";
import { downloadCsv, toCsv } from "@/lib/csv";
import { apiFetch } from "@/lib/api/client";

const detailRows: Array<{ key: keyof Registration; label: string }> = [
  { key: "full_name", label: "Full name" },
  { key: "nickname", label: "Nickname" },
  { key: "gender", label: "Gender" },
  { key: "whatsapp", label: "WhatsApp" },
  { key: "department", label: "Department" },
  { key: "faculty", label: "Faculty" },
  { key: "current_level", label: "Current level" },
  { key: "hostel_address", label: "Hostel address" },
  { key: "expectations", label: "Expectations" },
  { key: "referral_source", label: "Heard via" },
  { key: "told_friend", label: "Told a friend" },
  { key: "consent", label: "Consent" },
  { key: "submitted_at", label: "Submitted" },
];

const csvColumns = [
  { key: "full_name", header: "Full name" },
  { key: "nickname", header: "Nickname" },
  { key: "gender", header: "Gender" },
  { key: "whatsapp", header: "WhatsApp" },
  { key: "department", header: "Department" },
  { key: "faculty", header: "Faculty" },
  { key: "current_level", header: "Current level" },
  { key: "hostel_address", header: "Hostel address" },
  { key: "expectations", header: "Expectations" },
  { key: "referral_source", header: "Heard via" },
  { key: "told_friend", header: "Told a friend" },
  { key: "consent", header: "Consent" },
  { key: "submitted_at", header: "Submitted at" },
];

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

export default function SubmissionsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const editionFilter = searchParams.get("edition") ?? "";

  const [editions, setEditions] = useState<EventEdition[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Registration | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ editions: EventEdition[] }>("/api/editions")
      .then(({ editions }) => setEditions(editions))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    apiFetch<{ registrations: Registration[] }>(
      `/api/submissions${editionFilter ? `?eventId=${editionFilter}` : ""}`,
    )
      .then(({ registrations }) => {
        if (alive) setRegistrations(registrations);
      })
      .catch((e) => {
        if (alive) setError(e instanceof Error ? e.message : "Could not load");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [editionFilter]);

  const editionName = (id: string) => editions.find((e) => e.id === id)?.name ?? "—";

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return registrations;
    return registrations.filter((r) =>
      [r.full_name, r.nickname, r.whatsapp, r.department, r.faculty, r.current_level]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [registrations, search]);

  const exportCsv = () => {
    const csv = toCsv(filtered as unknown as Array<Record<string, unknown>>, csvColumns);
    const suffix = editionFilter ? `-${editionName(editionFilter).replace(/\s+/g, "-")}` : "";
    downloadCsv(`fyf-submissions${suffix}.csv`, csv);
  };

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
    <div className="a-page">
      <header className="a-page-head">
        <div className="a-page-title">
          <h1>Submissions</h1>
          <span className="a-count">{registrations.length}</span>
        </div>
        <div className="a-page-actions">
          <button type="button" className="a-btn" onClick={exportCsv} disabled={!filtered.length}>
            <Download size={15} aria-hidden="true" /> Export CSV
          </button>
        </div>
      </header>

      <div className="a-toolbar">
        <div className="a-search a-search-grow">
          <Search size={15} aria-hidden="true" />
          <input
            placeholder="Search name, phone, department…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search submissions"
          />
        </div>
        <select
          className="a-select a-select-auto"
          value={editionFilter}
          onChange={(e) =>
            router.replace(e.target.value ? `/admin/submissions?edition=${e.target.value}` : "/admin/submissions")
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

      {error && (
        <p className="a-error" role="alert">
          {error}
        </p>
      )}

      <div className="a-table-wrap">
        {loading ? (
          <p className="a-muted a-empty">Loading submissions…</p>
        ) : filtered.length === 0 ? (
          <div className="a-empty-state">
            <Inbox size={26} aria-hidden="true" />
            <p>{registrations.length ? "Nothing matches your search." : "No submissions yet."}</p>
            <span className="a-muted a-tiny">
              Registrations from the public form will appear here.
            </span>
          </div>
        ) : (
          <table className="a-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Level</th>
                <th>WhatsApp</th>
                <th>Heard via</th>
                <th>Edition</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} onClick={() => setSelected(row)} tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && setSelected(row)}>
                  <td>
                    <strong>{row.full_name}</strong>
                    <span className="a-cell-sub">{row.nickname}</span>
                  </td>
                  <td>{row.current_level}</td>
                  <td>{row.whatsapp}</td>
                  <td>{row.referral_source}</td>
                  <td>{editionName(row.event_id)}</td>
                  <td>{formatDate(row.submitted_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div className="a-drawer-backdrop" onClick={() => setSelected(null)}>
          <aside
            className="a-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={`Submission from ${selected.full_name}`}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="a-drawer-head">
              <div>
                <h2>{selected.full_name}</h2>
                <span className="a-muted a-tiny">{editionName(selected.event_id)}</span>
              </div>
              <button type="button" className="a-icon-btn" onClick={() => setSelected(null)}>
                <X size={16} aria-hidden="true" />
              </button>
            </header>
            <dl className="a-detail-list">
              {detailRows.map(({ key, label }) => {
                const raw = selected[key];
                const value = key === "submitted_at" ? formatDate(String(raw)) : String(raw ?? "—");
                return (
                  <div key={key} className="a-detail-row">
                    <dt>{label}</dt>
                    <dd>
                      {value}
                      {key === "whatsapp" && (
                        <button
                          type="button"
                          className="a-icon-btn"
                          title="Copy number"
                          onClick={() => copy(String(raw))}
                        >
                          {copied === String(raw) ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </aside>
        </div>
      )}
    </div>
  );
}
