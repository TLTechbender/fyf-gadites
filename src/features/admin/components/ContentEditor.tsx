"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ListTree,
  Loader2,
  MousePointerClick,
  Plus,
  Power,
  RotateCcw,
  Settings2,
  X,
} from "lucide-react";
import { useContentEditor } from "@/features/admin/hooks/useContentEditor";
import { ConfirmDialog } from "./ConfirmDialog";
import { FieldsEditor } from "./FieldsEditor";
import { ImageField } from "./ImageField";
import { VisualEditor } from "./VisualEditor";

export function ContentEditor() {
  const {
    reduced,
    editionsBusy,
    draft,
    status,
    statusLabel,
    statusDot,
    tab,
    setTab,
    device,
    setDevice,
    toast,
    setToast,
    pendingConfirm,
    setPendingConfirm,
    settingsOpen,
    setSettingsOpen,
    newOpen,
    setNewOpen,
    newName,
    setNewName,
    previewApi,
    current,
    liveEdition,
    hasDraftChanges,
    error,
    update,
    handlePublish,
    handleRevert,
    handleUnpublishSite,
    handleCreateEdition,
    draftError,
    retryDraft,
    dismissDraftError,
    publishing,
    unpublishing,
    creatingEdition,
  } = useContentEditor();

  const visualEditor = draft && (
    <VisualEditor
      content={draft}
      onChange={update}
      device={device}
      onDeviceChange={setDevice}
      apiRef={previewApi}
    />
  );

  return (
    <div className="flex min-h-svh min-w-0 flex-col gap-3.5 p-5 font-admin-body text-[0.875rem] leading-normal text-admin-ink admin:h-svh admin:p-6">
      <header className="flex shrink-0 flex-wrap items-center gap-3.5">
        <div className="mr-auto flex items-center gap-2.5">
          <h1 className="m-0 font-admin-heading text-[2rem] font-extrabold tracking-[0.01em] text-navy uppercase">
            {current?.name ?? "Content"}
          </h1>
          {current?.isLive && hasDraftChanges ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff5c4] px-2.5 py-1 text-[0.6875rem] font-extrabold tracking-[0.08em] text-[#8a6d00] uppercase">
              <span className="h-1.75 w-1.75 rounded-full bg-yellow shadow-[0_0_0_0.1875rem_#ffd92833]" />{" "}
              Live · draft has changes
            </span>
          ) : current?.isLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-admin-teal-soft px-2.5 py-1 text-[0.6875rem] font-extrabold tracking-[0.08em] text-admin-teal uppercase">
              <span className="h-1.75 w-1.75 rounded-full bg-admin-teal shadow-[0_0_0_0.1875rem_#00867d26]" />{" "}
              Live
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-admin-subtle px-2.5 py-1 text-[0.6875rem] font-extrabold tracking-[0.08em] text-muted uppercase">
              Inactive
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-1.5 text-[0.75rem] font-semibold text-muted">
            <span
              className={`h-1.75 w-1.75 rounded-full ${statusDot[status]}`}
            />{" "}
            {statusLabel[status]}
          </span>
          <button
            type="button"
            className="inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-lg border border-admin-border bg-white px-2.75 py-1.5 font-admin-body text-[0.75rem] font-bold text-admin-ink hover:border-admin-border-strong hover:bg-admin-subtle disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings2 size={15} aria-hidden="true" /> Site settings
          </button>
          <button
            type="button"
            className="inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-lg border border-admin-border bg-white px-2.75 py-1.5 font-admin-body text-[0.75rem] font-bold text-admin-ink hover:border-admin-border-strong hover:bg-admin-subtle disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => setNewOpen(true)}
          >
            <Plus size={15} aria-hidden="true" /> New edition
          </button>
        </div>
      </header>

      {draftError && (
        <div
          role="alert"
          className="flex shrink-0 flex-wrap items-center gap-2.5 rounded-lg border border-[#eec6cc] bg-admin-danger-soft px-3.5 py-2.5 font-admin-body text-[0.75rem] font-semibold text-[#a12232]"
        >
          <span className="min-w-0 flex-1">
            Couldn’t save draft — {draftError}
          </span>
          <button
            type="button"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#eec6cc] bg-white px-3 py-1 text-[0.6875rem] font-extrabold text-[#a12232] hover:bg-[#fff5c4]"
            onClick={retryDraft}
          >
            <RotateCcw size={11} aria-hidden="true" /> Retry
          </button>
          <button
            type="button"
            className="grid h-6 w-6 cursor-pointer place-items-center rounded-full text-[#a12232] hover:bg-white"
            onClick={dismissDraftError}
            aria-label="Dismiss save error"
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="inline-flex gap-1 rounded-[0.625rem] bg-admin-subtle p-0.75"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "visual"}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 px-3.25 py-1.75 font-admin-body text-[0.78125rem] font-bold ${tab === "visual" ? "bg-white text-navy shadow-[0_0.0625rem_0.25rem_rgba(16,28,73,0.1)]" : "bg-transparent text-muted"}`}
              onClick={() => setTab("visual")}
            >
              <MousePointerClick size={15} aria-hidden="true" /> Visual
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "fields"}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border-0 px-3.25 py-1.75 font-admin-body text-[0.78125rem] font-bold ${tab === "fields" ? "bg-white text-navy shadow-[0_0.0625rem_0.25rem_rgba(16,28,73,0.1)]" : "bg-transparent text-muted"}`}
              onClick={() => setTab("fields")}
            >
              <ListTree size={15} aria-hidden="true" /> All fields
            </button>
          </div>
          {error && (
            <p className="m-0 text-[0.8125rem] text-admin-danger" role="alert">
              {error}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-lg border border-admin-border bg-white px-3.75 py-2.25 font-admin-body text-[0.8125rem] font-bold text-admin-ink hover:border-admin-border-strong hover:bg-admin-subtle disabled:cursor-not-allowed disabled:opacity-50"
            onClick={handleRevert}
            disabled={
              !current?.published ||
              !hasDraftChanges ||
              publishing ||
              editionsBusy
            }
          >
            <RotateCcw size={14} aria-hidden="true" /> Revert to Previously
            Published
          </button>
          <button
            type="button"
            className="inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-lg border border-transparent bg-navy px-3.75 py-2.25 font-admin-body text-[0.8125rem] font-bold text-white transition-[background,border-color,opacity] duration-150 ease-linear hover:bg-[#1a2b66] disabled:cursor-not-allowed disabled:opacity-50"
            onClick={handlePublish}
            disabled={publishing || editionsBusy || !draft || !hasDraftChanges}
          >
            {publishing ? "Publishing…" : "Publish"}
          </button>
        </div>
      </div>

      <div
        className="relative flex min-h-0 min-w-0 flex-1 items-start admin:items-stretch"
        aria-busy={editionsBusy}
      >
        {!draft ? (
          <p className="py-7 text-center text-muted">Loading content…</p>
        ) : tab === "visual" ? (
          <>
            <div className="flex min-h-[32svh] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-admin-border bg-admin-surface px-6 py-4 text-center admin:hidden">
              <span className="text-[2rem]" aria-hidden="true">
                🙈
              </span>
              <h2 className="m-0 font-admin-heading text-[1.5rem] text-navy uppercase">
                Omo, wetin be this nha?
              </h2>
              <p className="m-0 max-w-[34ch] text-muted">
                Sorry o — the developer couldn’t gameplan for very small
                screens. Please find a bigger one and enjoy.
              </p>
              <button
                type="button"
                className="inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-lg border border-transparent bg-navy px-3.75 py-2.25 font-admin-body text-[0.8125rem] font-bold text-white hover:bg-[#1a2b66]"
                onClick={() => setTab("fields")}
              >
                Back to fields
              </button>
            </div>
            <div className="hidden min-h-0 min-w-0 flex-1 admin:flex">
              {visualEditor}
            </div>
          </>
        ) : (
          <div className="grid w-full min-h-0 min-w-0 grid-cols-1 gap-4 admin:flex-1 admin:grid-cols-[minmax(20.625rem,26.25rem)_minmax(0,1fr)]">
            <FieldsEditor
              content={draft}
              onChange={update}
              onLocate={(anchor) => previewApi.current?.scrollTo(anchor)}
            />
            <div className="hidden min-h-0 min-w-0 admin:flex">
              {visualEditor}
            </div>
          </div>
        )}
        {editionsBusy && (
          <div className="absolute inset-0 z-10 grid place-items-center rounded-xl bg-white/70 backdrop-blur-[0.0625rem]">
            <span className="inline-flex items-center gap-2 rounded-full border border-admin-border bg-white px-4 py-2 font-admin-body text-[0.75rem] font-bold text-navy shadow-[0_0.25rem_1rem_rgba(16,28,73,0.12)]">
              <Loader2
                size={14}
                aria-hidden="true"
                className="animate-spin text-admin-blue"
              />{" "}
              Refreshing editions…
            </span>
          </div>
        )}
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="fixed bottom-5.5 left-1/2 z-60 flex -translate-x-1/2 items-center gap-3 rounded-full bg-navy px-4.5 py-2.5 font-admin-body text-[0.8125rem] font-semibold text-white shadow-[0_0.75rem_2.125rem_rgba(16,28,73,0.35)]"
            role="status"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <span>{toast.message}</span>
            {toast.undo && (
              <button
                type="button"
                className="cursor-pointer rounded-full bg-white/15 px-2.5 py-0.5 text-[0.75rem] font-extrabold text-yellow hover:bg-white/25"
                onClick={() => {
                  toast.undo?.();
                  setToast(null);
                }}
              >
                Undo
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        confirm={pendingConfirm}
        onCancel={() => setPendingConfirm(null)}
      />

      <AnimatePresence>
        {settingsOpen && draft && (
          <motion.div
            className="fixed inset-0 z-50 bg-[rgba(16,28,73,0.32)]"
            onClick={() => setSettingsOpen(false)}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <motion.aside
              className="fixed top-0 right-0 flex h-svh w-[min(28.75rem,100%)] flex-col border-l border-admin-border bg-admin-surface shadow-[-1.25rem_0_3.75rem_rgba(16,28,73,0.18)]"
              role="dialog"
              aria-modal="true"
              aria-label="Site settings"
              onClick={(e) => e.stopPropagation()}
              initial={reduced ? false : { x: 24, opacity: 0.6 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduced ? undefined : { x: 24, opacity: 0.6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <header className="flex items-start justify-between gap-3 border-b border-admin-border px-5 py-4.5">
                <h2 className="m-0 text-[1.125rem]">Site settings</h2>
                <button
                  type="button"
                  className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink"
                  onClick={() => setSettingsOpen(false)}
                  aria-label="Close site settings"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </header>
              <div className="m-0 grid gap-3.5 overflow-y-auto px-5 pt-2 pb-6">
                <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                  <span>WhatsApp group URL (after registration)</span>
                  <input
                    className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
                    value={draft.registration.whatsappUrl}
                    onChange={(e) =>
                      update("registration.whatsappUrl", e.target.value)
                    }
                  />
                </label>
                <hr className="m-1.5 border-0 border-t border-admin-border" />
                <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                  <span>SEO page title</span>
                  <input
                    className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
                    value={draft.seo.title}
                    onChange={(e) => update("seo.title", e.target.value)}
                  />
                </label>
                <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                  <span>Meta description</span>
                  <textarea
                    className="min-h-16 w-full resize-y rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
                    rows={3}
                    value={draft.seo.description}
                    onChange={(e) => update("seo.description", e.target.value)}
                  />
                </label>
                <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                  <span>Social share title</span>
                  <input
                    className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
                    value={draft.seo.ogTitle}
                    onChange={(e) => update("seo.ogTitle", e.target.value)}
                  />
                </label>
                <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                  <span>Social share description</span>
                  <textarea
                    className="min-h-16 w-full resize-y rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
                    rows={3}
                    value={draft.seo.ogDescription}
                    onChange={(e) =>
                      update("seo.ogDescription", e.target.value)
                    }
                  />
                </label>
                <ImageField
                  label="Social share image"
                  image={draft.seo.ogImage}
                  onChange={(image) => update("seo.ogImage", image)}
                />
                <ImageField
                  label="Favicon"
                  image={draft.seo.favicon}
                  onChange={(image) => update("seo.favicon", image)}
                />
                <hr className="m-1.5 border-0 border-t border-admin-border" />
                <div className="grid gap-2.5 rounded-xl border border-admin-border bg-admin-paper p-3.5">
                  <span className="text-[0.8125rem] font-extrabold tracking-[0.08em] text-navy uppercase">
                    Site availability
                  </span>
                  <p className="m-0 text-[0.75rem] text-muted">
                    {liveEdition
                      ? `Currently live: ${liveEdition.name}`
                      : "The site is inactive — visitors see the inactive page until you publish an edition."}
                  </p>
                  <button
                    type="button"
                    className="inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-lg border border-admin-danger bg-white px-3.75 py-2.25 font-admin-body text-[0.8125rem] font-bold text-admin-danger hover:bg-admin-danger-soft disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={handleUnpublishSite}
                    disabled={!liveEdition || unpublishing}
                  >
                    <Power size={14} aria-hidden="true" />{" "}
                    {unpublishing ? "Unpublishing…" : "Unpublish site"}
                  </button>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {newOpen && (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-center bg-[rgba(16,28,73,0.4)] p-5 backdrop-blur-[0.125rem]"
            onClick={() => setNewOpen(false)}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <motion.div
              className="grid w-[min(27.5rem,100%)] gap-3.5 rounded-2xl bg-white p-5.5 shadow-[0_1.875rem_5rem_rgba(16,28,73,0.35)]"
              role="dialog"
              aria-modal="true"
              aria-label="New edition"
              onClick={(e) => e.stopPropagation()}
              initial={reduced ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18 }}
            >
              <header className="flex items-center justify-between gap-3">
                <h2 className="m-0 text-[1.125rem]">New edition</h2>
                <button
                  type="button"
                  className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink"
                  onClick={() => setNewOpen(false)}
                  aria-label="Close new edition"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </header>
              <p className="m-0 text-muted">
                We’ll copy everything from{" "}
                <strong>{current?.name ?? "the current edition"}</strong> into a
                new edition. It won’t go live until you publish it.
              </p>
              <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                <span>Edition name</span>
                <input
                  className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
                  placeholder="FYF 5.0"
                  value={newName}
                  autoFocus
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && void handleCreateEdition()
                  }
                />
              </label>
              <footer className="flex justify-end gap-2">
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-lg border border-admin-border bg-white px-3.75 py-2.25 font-admin-body text-[0.8125rem] font-bold text-admin-ink hover:border-admin-border-strong hover:bg-admin-subtle"
                  onClick={() => setNewOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-lg border border-transparent bg-navy px-3.75 py-2.25 font-admin-body text-[0.8125rem] font-bold text-white hover:bg-[#1a2b66] disabled:cursor-not-allowed disabled:opacity-50"
                  onClick={handleCreateEdition}
                  disabled={creatingEdition || !newName.trim()}
                >
                  {creatingEdition ? "Creating…" : "Create edition"}
                </button>
              </footer>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
