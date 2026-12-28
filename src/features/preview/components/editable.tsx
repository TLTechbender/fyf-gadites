"use client";

import NextImage from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ElementType,
  type KeyboardEvent,
} from "react";
import { Check, Palette, Trash2, X } from "lucide-react";
import { applyRange, toSegments, type RichText } from "@/shared/content/siteContentSchema";
import type { ImageRef } from "@/shared/content/siteContentSchema";
import { useUpload } from "@/features/preview/lib/queries/usePreviewUpload";
import { cx } from "@/shared/lib/pathUtils";
import { useEdit } from "@/features/preview/lib/editContext";
import {
  getSelectionOffsets,
  getSelectionRect,
  insertPlainText,
  setSelectionOffsets,
  type Offsets,
} from "@/features/preview/lib/richTextSelection";

export const BRAND_SWATCHES = [
  "#101c49",
  "#087fc6",
  "#1598e8",
  "#08a99f",
  "#ffd928",
  "#fffef9",
];

const editableClass =
  "cursor-text rounded-[0.1875rem] [outline:0.0625rem_dashed_transparent] outline-offset-[0.1875rem] [transition:outline-color_0.15s_ease,background_0.15s_ease] hover:bg-[rgba(21,152,232,0.06)] hover:[outline:0.0625rem_dashed_rgba(21,152,232,0.7)]";
const editableEmptyClass = "opacity-45";
const decorateClass =
  "relative isolate inline-block after:absolute after:right-[-0.06em] after:bottom-[0.04em] after:left-[-0.06em] after:-z-1 after:h-[0.22em] after:bg-yellow after:transform-[rotate(-2deg)] after:content-['']";
const inlineEditorBase =
  "max-w-full min-w-[4ch] rounded-sm border-[0.09375rem] border-solid bg-white px-1 py-0 field-sizing-content [font:inherit] text-inherit tracking-[inherit] leading-[inherit] outline-none";
const inlineEditorClass = (error: boolean) =>
  `${inlineEditorBase} ${error ? "border-[#b42332] shadow-[0_0_0_0.1875rem_rgba(180,35,50,0.14)]" : "border-[#1598e8]"}`;
const editingClass = (error: boolean) =>
  `cursor-text whitespace-pre-line rounded-sm [outline:0.125rem_solid_#1598e8] outline-offset-4 ${error ? " border-[#b42332] shadow-[0_0_0_0.1875rem_rgba(180,35,50,0.14)]" : ""}`;
const inlineErrorClass =
  "mt-1 block font-body text-[0.6875rem] font-bold text-[#b42332]";
const toolbarClass =
  "fixed z-999 flex items-center gap-1.5 rounded-[0.625rem] bg-navy p-[0.4375rem_0.5625rem] font-body shadow-[0_0.75rem_2rem_rgba(16,28,73,0.35)]";
const swatchClass =
  "h-5 w-5 cursor-pointer rounded-full border-2 border-[rgba(255,255,255,0.55)] p-0 hover:transform-[scale(1.15)]";
const colorInputClass =
  "grid h-6 w-6 cursor-pointer place-items-center overflow-hidden rounded-full bg-[rgba(255,255,255,0.16)] text-white";
const colorInputFieldClass =
  "absolute h-px w-px cursor-pointer opacity-0";
const rtBtnBase =
  "inline-flex cursor-pointer items-center gap-1.25 rounded-[0.4375rem] border-0 px-2.25 py-1.5 font-body text-[0.6875rem] font-bold";
const rtBtnClass =
  `${rtBtnBase} bg-[rgba(255,255,255,0.14)] text-white hover:bg-[rgba(255,255,255,0.26)]`;
const rtBtnPrimaryClass =
  `${rtBtnBase} bg-yellow text-navy hover:bg-[rgba(255,255,255,0.26)]`;
const rtDoneClass =
  "fixed right-4.5 bottom-4.5 z-998 cursor-pointer rounded-full border-0 bg-teal px-4.5 py-2.25 font-body text-[0.75rem] font-extrabold text-white shadow-[0_0.5rem_1.5rem_rgba(16,28,73,0.3)]";
const imageHoverOutline =
  "group-hover:[outline:0.1875rem_solid_rgba(21,152,232,0.85)] group-hover:[outline-offset:-0.1875rem]";
const imgEditTriggerClass =
  "absolute top-1/2 left-1/2 z-5 cursor-pointer rounded-full border-2 border-[rgba(255,255,255,0.85)] bg-navy px-4.5 py-2.5 font-body text-[0.75rem] font-extrabold tracking-[0.02em] text-white opacity-0 shadow-[0_0.625rem_1.75rem_rgba(16,28,73,0.4)] transform-[translate(-50%,-44%)] [transition:opacity_0.15s_ease,transform_0.15s_ease] group-hover:opacity-100 group-hover:transform-[translate(-50%,-50%)] focus-visible:opacity-100 focus-visible:transform-[translate(-50%,-50%)]";
const imgEditCardClass =
  "absolute top-3 left-1/2 z-10 grid w-[min(20rem,92vw)] gap-2.5 rounded-[0.875rem] border border-[#e6e8eb] bg-white p-4 text-left font-body text-[#14161a] shadow-[0_1.125rem_3.125rem_rgba(16,28,73,0.28)] transform-[translateX(-50%)]";
const imgEditPreviewClass =
  "grid place-items-center rounded-lg bg-[#f7f8fa] p-2";
const imgEditPreviewImgClass =
  `max-h-22.5 max-w-full object-contain ${imageHoverOutline}`;
const imgEditDropClass =
  "grid cursor-pointer place-items-center rounded-[0.5625rem] border-[0.09375rem] border-dashed border-[#1598e8] bg-[#eaf5fd] p-[0.875rem_0.625rem] text-center text-[0.75rem] font-bold text-navy";
const imgEditAltClass =
  "grid gap-1.25 text-[0.75rem] font-semibold";
const imgEditAltInputClass =
  "rounded-lg border border-[#dde3ec] px-2.5 py-2 font-body text-[0.75rem] font-normal";
const imgEditErrorClass = "text-[0.75rem] text-[#b42332]";
const imgEditActionsClass = "flex justify-end";
const closeBtnClass =
  "inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-[0.5625rem] border border-[#e6e8eb] bg-white px-2.5 py-1.5 font-[inherit] text-[0.75rem] font-bold text-[#14161a]";

/** Fields allowed to stay empty (poster captions/alt, optional hints, etc.). */
export const ALLOW_EMPTY = new Set([
  "alt",
  "hints",
  "placeholder",
  "caption",
  "note",
]);

function isAllowEmpty(fieldKey: string): boolean {
  for (const part of ALLOW_EMPTY) {
    if (fieldKey.includes(part)) return true;
  }
  return false;
}

/** Renders RichText segments as plain spans on the public site. */
export function RichTextSpan({ value, className }: { value: RichText; className?: string }) {
  return (
    <span className={className}>
      {toSegments(value).map((seg, i) => (
        <span
          key={i}
          className={seg.decorate ? decorateClass : undefined}
          style={seg.color ? { color: seg.color } : undefined}
        >
          {seg.text}
        </span>
      ))}
    </span>
  );
}

type EditableTextProps = {
  fieldKey: string;
  value: string;
  as?: ElementType;
  className?: string;
  multiline?: boolean;
};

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
  const [error, setError] = useState(false);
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
    if (!draft.trim() && !isAllowEmpty(fieldKey)) {
      setError(true);
      inputRef.current?.focus();
      return;
    }
    setEditing(false);
    setError(false);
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
        commit();
      } else if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        commit();
      }
    }
  };

  if (!editMode) return <Tag className={className}>{value}</Tag>;

  if (!editing) {
    return (
      <Tag
        className={cx(className, editableClass)}
        data-field={fieldKey}
        title="Double-click to edit"
        onDoubleClick={(e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          setEditing(true);
        }}
      >
        {value || <em className={editableEmptyClass}>Empty</em>}
      </Tag>
    );
  }

  const common = {
    className: inlineEditorClass(error),
    value: draft,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setDraft(e.target.value);
      if (error) setError(false);
    },
    onBlur: commit,
    onKeyDown,
    "data-field-input": fieldKey,
  };

  return (
    <Tag className={className}>
      {multiline ? (
        <textarea
          {...common}
          className={`${inlineEditorClass(error)} block w-full resize-y`}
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
      {error && <span className={inlineErrorClass}>This field can’t be empty.</span>}
    </Tag>
  );
}

type EditableRichTextProps = {
  fieldKey: string;
  value: RichText;
  mode: "color" | "decorate";
  as?: ElementType;
  className?: string;
  multiline?: boolean;
};

/** WYSIWYG inline editing: select a portion, then colour or decorate it. */
export function EditableRichText({
  fieldKey,
  value,
  mode,
  as: Tag = "span",
  className,
  multiline = true,
}: EditableRichTextProps) {
  const { editMode, change } = useEdit();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<RichText>(value);
  const [selection, setSelection] = useState<Offsets>(null);
  const [toolbar, setToolbar] = useState<{ left: number; top: number } | null>(null);
  const [error, setError] = useState(false);
  const rootRef = useRef<HTMLElement | null>(null);
  const cancelled = useRef(false);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  const refreshSelection = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const offsets = getSelectionOffsets(root);
    const rect = getSelectionRect(root);
    setSelection(offsets);
    if (offsets && rect) {
      setToolbar({
        left: Math.max(12, Math.min(window.innerWidth - 300, rect.left + rect.width / 2 - 140)),
        top: Math.max(12, rect.top - 54),
      });
    } else {
      setToolbar(null);
    }
  }, []);

  const applyStyle = (style: { color?: string | null; decorate?: boolean | null }) => {
    const root = rootRef.current;
    if (!root || !selection) return;
    const text = root.textContent ?? "";
    const next = applyRange({ text, ranges: draft.ranges }, selection.start, selection.end, style);
    setDraft(next);
    setError(false);
    requestAnimationFrame(() => {
      setSelectionOffsets(root, selection.start, selection.end);
      refreshSelection();
    });
  };

  const commit = useCallback(() => {
    const root = rootRef.current;
    const text = (root?.textContent ?? draft.text).trim();
    if (!text) {
      setError(true);
      root?.focus();
      return;
    }
    setEditing(false);
    setError(false);
    setToolbar(null);
    setSelection(null);
    if (cancelled.current) {
      cancelled.current = false;
      setDraft(value);
      return;
    }
    const next = { ...draft, text: root?.textContent ?? draft.text };
    if (JSON.stringify(next) !== JSON.stringify(value)) change(fieldKey, next);
  }, [change, draft, fieldKey, value]);

  if (!editMode) {
    return (
      <Tag className={className}>
        {toSegments(value).map((seg, i) => (
          <span
            key={i}
            className={seg.decorate ? decorateClass : undefined}
            style={seg.color ? { color: seg.color } : undefined}
          >
            {seg.text}
          </span>
        ))}
      </Tag>
    );
  }

  if (!editing) {
    return (
      <Tag
        className={cx(className, editableClass)}
        data-field={fieldKey}
        title="Double-click to edit and style"
        onDoubleClick={(e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          setEditing(true);
        }}
      >
        {toSegments(value).map((seg, i) => (
          <span
            key={i}
            className={seg.decorate ? decorateClass : undefined}
            style={seg.color ? { color: seg.color } : undefined}
          >
            {seg.text}
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <>
      <Tag
        ref={rootRef as never}
        className={editingClass(error)}
        contentEditable
        suppressContentEditableWarning
        spellCheck={false}
        data-field-input={fieldKey}
        onFocus={() => setEditing(true)}
        onMouseUp={refreshSelection}
        onKeyUp={refreshSelection}
        onBlur={(e: React.FocusEvent) => {
          // Ignore blur when focus moved into the floating toolbar.
          if (toolbar && (e.relatedTarget as HTMLElement | null)?.closest("[data-rt-toolbar]")) return;
          commit();
        }}
        onPaste={(e: React.ClipboardEvent) => {
          e.preventDefault();
          const text = e.clipboardData.getData("text/plain");
          const root = rootRef.current;
          if (root) insertPlainText(root, multiline ? text : text.replace(/\s*\n\s*/g, " "));
          setError(false);
        }}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.key === "Escape") {
            cancelled.current = true;
            rootRef.current?.blur();
          } else if (e.key === "Enter") {
            e.preventDefault();
            const root = rootRef.current;
            if (root) insertPlainText(root, multiline ? "\n" : " ");
          }
        }}
      >
        {toSegments(draft).map((seg, i) => (
          <span
            key={i}
            className={seg.decorate ? decorateClass : undefined}
            style={seg.color ? { color: seg.color } : undefined}
          >
            {seg.text}
          </span>
        ))}
      </Tag>
      {error && <span className={inlineErrorClass}>This field can’t be empty.</span>}

      {toolbar && (
        <div
          data-rt-toolbar
          className={toolbarClass}
          style={{ left: toolbar.left, top: toolbar.top }}
          onMouseDown={(e) => e.preventDefault()}
        >
          {mode === "decorate" ? (
            <button type="button" className={rtBtnPrimaryClass} onClick={() => applyStyle({ color: "#087fc6", decorate: true })}>
              <Palette size={14} /> Decorate
            </button>
          ) : (
            <>
              {BRAND_SWATCHES.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={swatchClass}
                  style={{ background: color }}
                  title={`Colour ${color}`}
                  onClick={() => applyStyle({ color })}
                />
              ))}
              <label className={colorInputClass} title="Custom colour">
                <input
                  type="color"
                  className={colorInputFieldClass}
                  onChange={(e) => applyStyle({ color: e.target.value })}
                  defaultValue="#087fc6"
                />
                <Palette size={13} />
              </label>
              <button type="button" className={rtBtnClass} title="Highlight" onClick={() => applyStyle({ decorate: true })}>
                Highlight
              </button>
            </>
          )}
          <button type="button" className={rtBtnClass} title="Clear styling" onClick={() => applyStyle({ color: null, decorate: null })}>
            <X size={14} />
          </button>
          <button type="button" className={rtBtnClass} title="Done editing" onClick={commit}>
            <Check size={14} />
          </button>
        </div>
      )}
      {toolbar && selection && (
        <button type="button" className={rtDoneClass} onClick={commit}>
          Done
        </button>
      )}
    </>
  );
}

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

import { HERO_IMAGE_SIZES, POSTER_IMAGE_SIZES } from "@/shared/lib/imageSizes";

/** Image that reveals a centred upload card when clicked in the admin preview. */
export function EditableImage({ fieldKey, image, className, priority = false }: {
  fieldKey: string;
  image: ImageRef;
  className?: string;
  priority?: boolean;
}) {
  const { editMode, change } = useEdit();
  const [open, setOpen] = useState(false);

  const upload = useUpload();
  const [error, setError] = useState<string | null>(null);

  const onFile = async (file: File) => {
    setError(null);
    try {
      const { width, height } = await readImageSize(file);
      const data = await upload.mutateAsync(file);
      change(fieldKey, { ...image, url: data.url, path: data.path, width, height });
      setOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    }
  };

  const img = (
    <NextImage
      src={image.url}
      alt={image.alt}
      width={image.width}
      height={image.height}
      className={cx(className, editMode && imageHoverOutline)}
      sizes={priority ? HERO_IMAGE_SIZES : POSTER_IMAGE_SIZES}
      priority={priority}
      fetchPriority={priority ? "high" : undefined}
      loading={priority ? undefined : "lazy"}
      quality={85}
    />
  );
  if (!editMode) return img;

  return (
    <span className="group relative block" data-field={fieldKey}>
      {img}
      <button
        type="button"
        className={imgEditTriggerClass}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
      >
        Upload image
      </button>
      {open && (
        <span className={imgEditCardClass} onClick={(e) => e.stopPropagation()}>
          <strong className="text-[0.875rem]">Upload image</strong>
          <span className={imgEditPreviewClass}><img src={image.url} alt="" className={imgEditPreviewImgClass} /></span>
          <label className={imgEditDropClass}>
            <input
              type="file"
              className="hidden"
              accept="image/jpeg,image/png,image/webp,image/svg+xml"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onFile(f);
                e.target.value = "";
              }}
            />
            {upload.isPending ? "Uploading…" : "Choose a file or drop it here"}
          </label>
          <label className={imgEditAltClass}>
            Alt text
            <input className={imgEditAltInputClass} value={image.alt} onChange={(e) => change(fieldKey, { ...image, alt: e.target.value })} />
          </label>
          {error && <span className={imgEditErrorClass}>{error}</span>}
          <span className={imgEditActionsClass}>
            <button type="button" className={closeBtnClass} onClick={() => setOpen(false)}>Close</button>
          </span>
        </span>
      )}
    </span>
  );
}
