"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { Monitor, RefreshCw, Smartphone, Tablet } from "lucide-react";
import type { SiteContent } from "@/shared/content/siteContentSchema";
import { cx } from "@/shared/lib/pathUtils";
import { previewBridge } from "@/features/preview/lib/previewBridge";

export type Device = "desktop" | "tablet" | "mobile";
export type PreviewApi = { scrollTo: (key: string) => void };

const devices: Array<{ id: Device; label: string; icon: typeof Monitor }> = [
  { id: "desktop", label: "Desktop", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];

export function VisualEditor({
  content,
  onChange,
  device,
  onDeviceChange,
  apiRef,
}: {
  content: SiteContent;
  onChange: (path: string, value: unknown) => void;
  device: Device;
  onDeviceChange: (device: Device) => void;
  apiRef?: MutableRefObject<PreviewApi | null>;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(
    () =>
      previewBridge.parent.listen(iframeRef.current, (message) => {
        if (message.type === "ready") setReady(true);
        if (message.type === "change")
          onChangeRef.current(message.key, message.value);
      }),
    [reloadKey],
  );

  useEffect(() => {
    if (!ready) return;
    previewBridge.parent.send(iframeRef.current, { type: "content", content });
  }, [content, ready]);

  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      scrollTo: (key) =>
        previewBridge.parent.send(iframeRef.current, { type: "scroll", key }),
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef]);

  const frameWidth =
    device === "tablet"
      ? "w-3xl shrink-0"
      : device === "mobile"
        ? "w-97.5 shrink-0"
        : "w-full";

  return (
    <div className="flex h-full w-full min-h-0 flex-col gap-2.5">
      <div className="flex flex-wrap items-center gap-3">
        <span className="mr-auto inline-flex items-center gap-1.75 text-[0.75rem] text-muted">
          <span className="h-1 w-1.75 rounded-full bg-admin-blue shadow-[0_0_0_0.1875rem_#1598e826]" />{" "}
          Double-click any text to edit
        </span>
        <div className="flex items-center gap-1.5">
          <div
            className="inline-flex gap-0.5 rounded-lg border border-admin-border bg-white p-0.5"
            role="group"
            aria-label="Preview width"
          >
            {devices.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={cx(
                  "grid h-6.5 w-7.5 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-muted",
                  device === id && "text-black bg-yellow font-extrabold",
                )}
                onClick={() => onDeviceChange(id)}
                title={label}
                aria-pressed={device === id}
              >
                <Icon size={15} aria-hidden="true" />
              </button>
            ))}
          </div>
          <button
            type="button"
            className="grid h-7.5 w-7.5 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink"
            title="Reload preview"
            onClick={() => {
              setReady(false);
              setReloadKey((k) => k + 1);
            }}
          >
            <RefreshCw size={15} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 justify-center overflow-auto rounded-[0.875rem] border border-admin-border bg-[radial-gradient(circle_at_1px_1px,#dfe3e9_1px,transparent_0)_0_0/1.125rem_1.125rem,#f2f4f7] p-3.5">
        <iframe
          key={reloadKey}
          ref={iframeRef}
          src="/preview"
          title="Live preview"
          className={`h-full max-w-full rounded-[0.625rem] border-0 bg-white shadow-[0_0.75rem_2.375rem_rgba(16,28,73,0.12)] ${frameWidth}`}
        />
      </div>
    </div>
  );
}
