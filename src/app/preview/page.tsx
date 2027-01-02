"use client";

import { useEffect, useState } from "react";
import { EditContext } from "@/features/preview/lib/editContext";
import { previewBridge } from "@/features/preview/lib/previewBridge";
import { LandingPage } from "@/features/preview/components/LandingPage";
import type { SiteContent } from "@/shared/content/siteContentSchema";
/**
 * Rendered inside the admin's preview iframe. The parent editor sends the
 * draft content over postMessage; edits made here are sent back up.
 */
export default function PreviewPage() {
  const [content, setContent] = useState<SiteContent | null>(null);

  useEffect(
    () =>
      previewBridge.iframe.listen((message) => {
        if (message.type === "content") setContent(message.content);
        if (message.type === "scroll") {
          const el = document.querySelector(`[data-field^="${message.key}"]`);
          el?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }),
    [],
  );

  useEffect(() => {
    previewBridge.iframe.send({ type: "ready" });
  }, []);

  // In edit mode, links inside the iframe must never navigate or smooth-scroll.
  useEffect(() => {
    const blockLinks = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest("a"))
        event.preventDefault();
    };
    document.addEventListener("click", blockLinks, true);
    return () => document.removeEventListener("click", blockLinks, true);
  }, []);

  const updateField = previewBridge.iframe.updateField;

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
    <EditContext.Provider value={{ editMode: true, updateField }}>
      <LandingPage content={content} />
    </EditContext.Provider>
  );
}
