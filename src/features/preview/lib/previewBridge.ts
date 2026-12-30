import type { SiteContent } from "@/shared/content/siteContentSchema";


export type PreviewMessage =
  | { type: "ready" }
  | { type: "content"; content: SiteContent }
  | { type: "change"; key: string; value: unknown }
  | { type: "scroll"; key: string };

function parseMessage(data: unknown): PreviewMessage | null {
  if (!data || typeof data !== "object") return null;
  const msg = data as Record<string, unknown>;
  if (msg.type === "ready") return { type: "ready" };
  if (msg.type === "content" && msg.content) {
    return { type: "content", content: msg.content as SiteContent };
  }
  if (msg.type === "change" && typeof msg.key === "string") {
    return { type: "change", key: msg.key, value: msg.value };
  }
  if (msg.type === "scroll" && typeof msg.key === "string") {
    return { type: "scroll", key: msg.key };
  }
  return null;
}

export const previewBridge = {

  parent: {
    send(iframe: HTMLIFrameElement | null, message: PreviewMessage): void {
      iframe?.contentWindow?.postMessage(message, window.location.origin);
    },
    listen(
      iframe: HTMLIFrameElement | null,
      onMessage: (message: PreviewMessage) => void,
    ): () => void {
      const handler = (event: MessageEvent) => {
        if (!iframe || event.source !== iframe.contentWindow) return;
        const parsed = parseMessage(event.data);
        if (parsed) onMessage(parsed);
      };
      window.addEventListener("message", handler);
      return () => window.removeEventListener("message", handler);
    },
  },


  iframe: {
    send(message: PreviewMessage): void {
      window.parent.postMessage(message, window.location.origin);
    },
    listen(onMessage: (message: PreviewMessage) => void): () => void {
      const handler = (event: MessageEvent) => {
        const parsed = parseMessage(event.data);
        if (parsed) onMessage(parsed);
      };
      window.addEventListener("message", handler);
      return () => window.removeEventListener("message", handler);
    },
    updateField(key: string, value: unknown): void {
      previewBridge.iframe.send({ type: "change", key, value });
    },
  },
};
