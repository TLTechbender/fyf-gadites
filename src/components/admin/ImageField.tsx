"use client";

import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import type { ImageRef } from "@/content/schema";
import { apiFetch } from "@/lib/api/client";

async function readImageSize(file: File): Promise<{ width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return { width: img.naturalWidth, height: img.naturalHeight };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ImageField({
  label,
  image,
  onChange,
}: {
  label: string;
  image: ImageRef;
  onChange: (image: ImageRef) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const { width, height } = await readImageSize(file);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("width", String(width));
      fd.append("height", String(height));
      const data = await apiFetch<{ url: string; path: string }>("/api/upload", {
        method: "POST",
        body: fd,
      });
      onChange({ ...image, url: data.url, path: data.path, width, height });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="a-image-field">
      <span className="a-field-label">{label}</span>
      <div className="a-image-row">
        <span className="a-image-thumb">
          <img src={image.url} alt="" />
        </span>
        <div className="a-image-meta">
          <span className="a-tiny a-muted">
            {image.width} × {image.height}px{image.path ? " · uploaded" : " · placeholder"}
          </span>
          <button
            type="button"
            className="a-btn a-btn-ghost a-btn-sm"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
          >
            <Upload size={13} aria-hidden="true" /> {busy ? "Uploading…" : "Replace"}
          </button>
          {error && <span className="a-error a-tiny">{error}</span>}
        </div>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void upload(file);
          e.target.value = "";
        }}
      />
      <label className="a-field a-field-tight">
        <span>Alt text</span>
        <input
          className="a-input"
          value={image.alt}
          onChange={(e) => onChange({ ...image, alt: e.target.value })}
        />
      </label>
    </div>
  );
}
