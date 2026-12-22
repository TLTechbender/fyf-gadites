"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ListTree, MousePointerClick, Plus, X } from "lucide-react";
import type { EventEdition, SiteContent } from "@/content/schema";
import { setAtPath } from "@/lib/utils";
import { apiFetch } from "@/lib/api/client";
import { FieldsEditor } from "./FieldsEditor";
import { VisualEditor, type Device, type PreviewApi } from "./VisualEditor";

type SaveStatus = "idle" | "saving" | "saved" | "error";

const statusLabel: Record<SaveStatus, string> = {
  idle: "All changes saved",
  saving: "Saving…",
  saved: "Saved",
  error: "Save failed",
};

export function ContentEditor() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [editions, setEditions] = useState<EventEdition[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"visual" | "fields">("visual");
  const [device, setDevice] = useState<Device>("desktop");
  const [toast, setToast] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);
  const previewApi = useRef<PreviewApi | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const apply = () => setIsNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Initial load.
  useEffect(() => {
    let alive = true;
    apiFetch<{ editions: EventEdition[] }>("/api/editions")
      .then(({ editions: list }) => {
        if (!alive) return;
        setEditions(list);
        const fromQuery = searchParams.get("edition");
        const id =
          list.find((e) => e.id === fromQuery)?.id ??
          list.find((e) => e.isLive)?.id ??
          list[0]?.id ??
          null;
        setSelectedId(id);
      })
      .catch((e) => {
        if (alive) setError(e instanceof Error ? e.message : "Could not load content");
      });
    return () => {
      alive = false;
    };
    // Search params are read once on mount; later changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Edition switch from the sidebar dropdown (?edition=...).
  useEffect(() => {
    const requested = searchParams.get("edition");
    if (!requested || requested === selectedId) return;
    if (!editions.some((e) => e.id === requested)) return;
    if (draft && saved && JSON.stringify(draft) !== JSON.stringify(saved)) {
      // Flush pending edits for the edition we are leaving.
      void apiFetch("/api/content/draft", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: selectedId, draft }),
      }).catch(() => {});
    }
    setSelectedId(requested);
  }, [searchParams, editions, selectedId, draft, saved]);

  // Load the selected edition into the editor.
  useEffect(() => {
    const edition = editions.find((e) => e.id === selectedId);
    if (!edition) return;
    setDraft(edition.draft);
    setSaved(edition.draft);
    setStatus("idle");
  }, [selectedId, editions]);

  // Debounced autosave to the draft.
  useEffect(() => {
    if (!draft || !saved || !selectedId) return;
    if (JSON.stringify(draft) === JSON.stringify(saved)) return;
    setStatus("saving");
    const payload = draft;
    const timer = setTimeout(async () => {
      try {
        await apiFetch("/api/content/draft", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ id: selectedId, draft: payload }),
        });
        setSaved(payload);
        setStatus("saved");
        setError(null);
      } catch (e) {
        setStatus("error");
        setError(e instanceof Error ? e.message : "Could not save");
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [draft, saved, selectedId]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const current = useMemo(
    () => editions.find((e) => e.id === selectedId) ?? null,
    [editions, selectedId],
  );

  const update = useCallback((path: string, value: unknown) => {
    setDraft((d) => (d ? setAtPath(d, path, value) : d));
  }, []);

  const publish = async () => {
    if (!selectedId || !draft) return;
    if (!window.confirm(`Publish ${current?.name ?? "this edition"}? The live site updates immediately.`)) {
      return;
    }
    setPublishing(true);
    setError(null);
    try {
      await apiFetch("/api/content/draft", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: selectedId, draft }),
      });
      const { edition } = await apiFetch<{ edition: EventEdition }>("/api/content/publish", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: selectedId }),
      });
      setSaved(draft);
      setStatus("saved");
      setEditions((prev) =>
        prev.map((e) => (e.id === selectedId ? edition : { ...e, isLive: false })),
      );
      setToast(`${edition.name} is live`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not publish");
    } finally {
      setPublishing(false);
    }
  };

  const createEdition = async () => {
    const name = newName.trim();
    if (!name || !selectedId) return;
    setCreating(true);
    setError(null);
    try {
      const { edition } = await apiFetch<{ edition: EventEdition }>("/api/content/create-edition", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, cloneFromId: selectedId }),
      });
      setEditions((prev) => [edition, ...prev]);
      setSelectedId(edition.id);
      router.replace(`/admin/content?edition=${edition.id}`);
      setNewOpen(false);
      setNewName("");
      setToast(`Created ${edition.name} as a copy of ${current?.name ?? "the current edition"}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create edition");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="a-page">
      <header className="a-page-head">
        <div className="a-page-title">
          <h1>{current?.name ?? "Content"}</h1>
          {current?.isLive && (
            <span className="a-live">
              <span className="a-dot" /> Live
            </span>
          )}
        </div>
        <div className="a-page-actions">
          <span className={`a-save-chip a-save-${status}`}>{statusLabel[status]}</span>
          <button type="button" className="a-btn a-btn-ghost a-btn-sm" onClick={() => setNewOpen(true)}>
            <Plus size={15} aria-hidden="true" /> New edition
          </button>
          <button
            type="button"
            className="a-btn"
            onClick={publish}
            disabled={publishing || !draft || status === "saving"}
          >
            {publishing ? "Publishing…" : "Publish"}
          </button>
        </div>
      </header>

      <div className="a-toolbar">
        <div className="a-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "visual"}
            className={tab === "visual" ? "active" : ""}
            onClick={() => setTab("visual")}
          >
            <MousePointerClick size={15} aria-hidden="true" /> Visual
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "fields"}
            className={tab === "fields" ? "active" : ""}
            onClick={() => setTab("fields")}
          >
            <ListTree size={15} aria-hidden="true" /> All fields
          </button>
        </div>
        {error && (
          <span className="a-error" role="alert">
            {error}
          </span>
        )}
      </div>

      <div className="a-editor-area">
        {!draft ? (
          <p className="a-muted a-empty">Loading content…</p>
        ) : tab === "visual" ? (
          isNarrow ? (
            <div className="a-mobile-overlay">
              <span className="a-mobile-emoji" aria-hidden="true">
                🙈
              </span>
              <h2>Omo, wetin be this nha?</h2>
              <p>
                Sorry o — the developer couldn’t gameplan for very small screens. Please find a
                bigger one and enjoy.
              </p>
              <button type="button" className="a-btn" onClick={() => setTab("fields")}>
                Back to fields
              </button>
            </div>
          ) : (
            <VisualEditor
              content={draft}
              onChange={update}
              device={device}
              onDeviceChange={setDevice}
              apiRef={previewApi}
            />
          )
        ) : isNarrow ? (
          <FieldsEditor content={draft} onChange={update} />
        ) : (
          <div className="a-split">
            <FieldsEditor
              content={draft}
              onChange={update}
              onLocate={(anchor) => previewApi.current?.scrollTo(anchor)}
            />
            <VisualEditor
              content={draft}
              onChange={update}
              device={device}
              onDeviceChange={setDevice}
              apiRef={previewApi}
            />
          </div>
        )}
      </div>

      {toast && (
        <div className="a-toast" role="status">
          {toast}
        </div>
      )}

      {newOpen && (
        <div className="a-modal-backdrop" onClick={() => setNewOpen(false)}>
          <div className="a-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <header className="a-modal-head">
              <h2>New edition</h2>
              <button type="button" className="a-icon-btn" onClick={() => setNewOpen(false)}>
                <X size={16} aria-hidden="true" />
              </button>
            </header>
            <p className="a-muted">
              We’ll copy everything from <strong>{current?.name ?? "the current edition"}</strong>{" "}
              (text and images) into a new edition. It won’t go live until you publish it.
            </p>
            <label className="a-field">
              <span>Edition name</span>
              <input
                className="a-input"
                placeholder="FYF 5.0"
                value={newName}
                autoFocus
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void createEdition();
                }}
              />
            </label>
            <footer className="a-modal-foot">
              <button type="button" className="a-btn a-btn-ghost" onClick={() => setNewOpen(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="a-btn"
                onClick={createEdition}
                disabled={creating || !newName.trim()}
              >
                {creating ? "Creating…" : "Create edition"}
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
