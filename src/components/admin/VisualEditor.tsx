"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { Monitor, RefreshCw, Smartphone, Tablet } from "lucide-react";
import type { SiteContent } from "@/content/schema";
import { cx } from "@/lib/utils";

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

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!iframeRef.current || event.source !== iframeRef.current.contentWindow) return;
      const data = event.data as { type?: string; key?: string; value?: unknown };
      if (data?.type === "ready") setReady(true);
      if (data?.type === "change" && typeof data.key === "string") {
        onChangeRef.current(data.key, data.value);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [reloadKey]);

  useEffect(() => {
    if (!ready) return;
    iframeRef.current?.contentWindow?.postMessage({ type: "content", content }, "*");
  }, [content, ready]);

  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      scrollTo: (key) => {
        iframeRef.current?.contentWindow?.postMessage({ type: "scroll", key }, "*");
      },
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef]);

  return (
    <div className="a-preview">
      <div className="a-preview-bar">
        <span className="a-preview-note">
          <span className="a-dot a-dot-blue" /> Double-click any text to edit · click an image to
          upload
        </span>
        <div className="a-preview-tools">
          <div className="a-device-toggle" role="group" aria-label="Preview width">
            {devices.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={cx(device === id && "active")}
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
            className="a-icon-btn"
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
      <div className={cx("a-preview-stage", `a-preview-${device}`)}>
        <iframe
          key={reloadKey}
          ref={iframeRef}
          src="/preview"
          title="Live preview"
          className="a-preview-frame"
        />
      </div>
    </div>
  );
}
