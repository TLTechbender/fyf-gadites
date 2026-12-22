"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ElementType,
  type KeyboardEvent,
} from "react";
import { useEdit } from "./edit-context";
import type { ImageRef } from "@/content/schema";
import { apiFetch } from "@/lib/api/client";
import { cx } from "@/lib/utils";

type EditableTextProps = {
  fieldKey: string;
  value: string;
  as?: ElementType;
  className?: string;
  multiline?: boolean;
};

/**
 * Renders plain text on the public site. In the admin preview it becomes
 * double-click editable, committing to the shared draft content.
 */
export function EditableText({
  fieldKey,
  value,
  as: Tag = "span",
  className,
  multiline = false,
}: EditableTextProps) {
  const { editMode, change } = useEdit();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const cancelled = useRef(false);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const commit = useCallback(() => {
    setEditing(false);
    if (cancelled.current) {
      cancelled.current = false;
      setDraft(value);
      return;
    }
    if (draft !== value) change(fieldKey, draft);
  }, [change, draft, fieldKey, value]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      cancelled.current = true;
      e.currentTarget.blur();
    } else if (e.key === "Enter") {
      if (!multiline) {
        e.preventDefault();
        e.currentTarget.blur();
      } else if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        e.currentTarget.blur();
      }
    }
  };

  if (!editMode) {
    return <Tag className={className}>{value}</Tag>;
  }

  if (!editing) {
    return (
      <Tag
        className={cx(className, "editable")}
        data-field={fieldKey}
        title="Double-click to edit"
        onDoubleClick={(e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          setEditing(true);
        }}
        onClick={(e: React.MouseEvent) => {
          // Stop links/buttons from navigating while editing.
          if ((e.target as HTMLElement).closest("a,button")) e.preventDefault();
        }}
      >
        {value}
      </Tag>
    );
  }

  const common = {
    className: "inline-editor",
    value: draft,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setDraft(e.target.value),
    onBlur: commit,
    onKeyDown,
    "data-field-input": fieldKey,
  };

  return (
    <Tag className={className}>
      {multiline ? (
        <textarea
          {...common}
          ref={(el) => {
            inputRef.current = el;
          }}
          rows={Math.max(2, draft.split("\n").length)}
        />
      ) : (
        <input
          {...common}
          ref={(el) => {
            inputRef.current = el;
          }}
        />
      )}
    </Tag>
  );
}

type EditableImageProps = {
  fieldKey: string;
  image: ImageRef;
  className?: string;
};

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

/** Image that reveals an upload card when clicked in the admin preview. */
export function EditableImage({ fieldKey, image, className }: EditableImageProps) {
  const { editMode, change } = useEdit();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    setUploading(true);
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
      change(fieldKey, {
        ...image,
        url: data.url,
        path: data.path,
        width,
        height,
      });
      setOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const img = (
    <img
      src={image.url}
      alt={image.alt}
      width={image.width}
      height={image.height}
      className={className}
      loading="lazy"
    />
  );

  if (!editMode) return img;

  return (
    <span className="img-edit" data-field={fieldKey}>
      {img}
      <button
        type="button"
        className="img-edit-trigger"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
      >
        Upload image
      </button>
      {open && (
        <span className="img-edit-card" onClick={(e) => e.stopPropagation()}>
          <strong>Upload image</strong>
          <span className="img-edit-preview">
            <img src={image.url} alt="" />
          </span>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/svg+xml"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void upload(f);
            }}
          />
          <label className="img-edit-alt">
            Alt text
            <input
              value={image.alt}
              onChange={(e) => change(fieldKey, { ...image, alt: e.target.value })}
            />
          </label>
          {uploading && <span className="img-edit-status">Uploading…</span>}
          {error && <span className="img-edit-error">{error}</span>}
          <span className="img-edit-actions">
            <button type="button" className="a-btn a-btn-ghost a-btn-sm" onClick={() => setOpen(false)}>
              Close
            </button>
          </span>
        </span>
      )}
    </span>
  );
}
