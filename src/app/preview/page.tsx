"use client";

import { useEffect, useState } from "react";
import { EditContext } from "@/components/landing/edit-context";
import { LandingPage } from "@/components/landing/LandingPage";
import type { SiteContent } from "@/content/schema";
import "./edit.css";

/**
 * Rendered inside the admin's preview iframe. The parent editor sends the
 * draft content over postMessage; edits made here are sent back up.
 */
export default function PreviewPage() {
  const [content, setContent] = useState<SiteContent | null>(null);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; content?: SiteContent; key?: string };
      if (!data || typeof data !== "object") return;
      if (data.type === "content" && data.content) setContent(data.content);
      if (data.type === "scroll" && typeof data.key === "string") {
        const el = document.querySelector(`[data-field^="${data.key}"]`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "ready" }, "*");
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const change = (key: string, value: unknown) => {
    window.parent.postMessage({ type: "change", key, value }, "*");
  };

  if (!content) {
    return (
      <div
        style={{
          display: "grid",
          placeItems: "center",
          minHeight: "100svh",
          fontFamily: '"DM Sans", sans-serif',
          color: "#101c49",
        }}
      >
        Loading preview…
      </div>
    );
  }

  return (
    <EditContext.Provider value={{ editMode: true, change }}>
      <LandingPage content={content} />
    </EditContext.Provider>
  );
}
