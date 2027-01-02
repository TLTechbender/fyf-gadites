"use client";

import NextImage from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type ElementType,
  type KeyboardEvent,
} from "react";
import { Check, Palette, Trash2, X } from "lucide-react";
import {
  applyRange,
  toSegments,
  type RichText,
} from "@/shared/content/siteContentSchema";
import type { ImageRef } from "@/shared/content/siteContentSchema";
import { useUploadImage } from "@/features/admin/hooks/useAdminActions";
import {
  describeActionError,
  isRetryableError,
} from "@/shared/lib/actionErrors";
import { MAX_IMAGE_LABEL } from "@/shared/lib/uploadLimits";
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
  `${inlineEditorBase} ${error ? "border-admin-danger shadow-[0_0_0_0.1875rem_rgba(180,35,50,0.14)]" : "border-admin-blue"}`;
const editingClass = (error: boolean) =>
  `cursor-text whitespace-pre-line rounded-sm [outline:0.125rem_solid_#1598e8] outline-offset-4 ${error ? " border-admin-danger shadow-[0_0_0_0.1875rem_rgba(180,35,50,0.14)]" : ""}`;
const inlineErrorClass =
  "mt-1 block font-body text-[0.6875rem] font-bold text-admin-danger";
const toolbarClass =
  "fixed z-999 flex items-center gap-1.5 rounded-[0.625rem] bg-navy p-[0.4375rem_0.5625rem] font-body shadow-[0_0.75rem_2rem_rgba(16,28,73,0.35)]";
const swatchClass =
  "h-5 w-5 cursor-pointer rounded-full border-2 border-[rgba(255,255,255,0.55)] p-0 hover:transform-[scale(1.15)]";
const colorInputClass =
  "grid h-6 w-6 cursor-pointer place-items-center overflow-hidden rounded-full bg-[rgba(255,255,255,0.16)] text-white";
const colorInputFieldClass = "absolute h-px w-px cursor-pointer opacity-0";
const rtBtnBase =
  "inline-flex cursor-pointer items-center gap-1.25 rounded-[0.4375rem] border-0 px-2.25 py-1.5 font-body text-[0.6875rem] font-bold";
const rtBtnClass = `${rtBtnBase} bg-[rgba(255,255,255,0.14)] text-white hover:bg-[rgba(255,255,255,0.26)]`;
const rtBtnPrimaryClass = `${rtBtnBase} bg-yellow text-navy hover:bg-[rgba(255,255,255,0.26)]`;
const imageHoverOutline =
  "group-hover:[outline:0.1875rem_solid_rgba(21,152,232,0.85)] group-hover:[outline-offset:-0.1875rem]";
const imgEditTriggerClass =
  "absolute top-1/2 left-1/2 z-5 cursor-pointer rounded-full border-2 border-[rgba(255,255,255,0.85)] bg-navy px-4.5 py-2.5 font-body text-[0.75rem] font-extrabold tracking-[0.02em] text-white opacity-0 shadow-[0_0.625rem_1.75rem_rgba(16,28,73,0.4)] transform-[translate(-50%,-44%)] [transition:opacity_0.15s_ease,transform_0.15s_ease] group-hover:opacity-100 group-hover:transform-[translate(-50%,-50%)] focus-visible:opacity-100 focus-visible:transform-[translate(-50%,-50%)]";
const imgEditCardClass =
  "absolute top-3 left-1/2 z-10 grid w-[min(20rem,92vw)] gap-2.5 rounded-[0.875rem] border border-admin-border bg-white p-4 text-left font-body text-admin-ink shadow-[0_1.125rem_3.125rem_rgba(16,28,73,0.28)] transform-[translateX(-50%)]";
const imgEditPreviewClass =
  "grid place-items-center rounded-lg bg-admin-bg p-2";
const imgEditPreviewImgClass = `max-h-22.5 max-w-full object-contain ${imageHoverOutline}`;
const imgEditDropClass =
  "grid cursor-pointer place-items-center rounded-[0.5625rem] border-[0.09375rem] border-dashed border-admin-blue bg-admin-blue-soft p-[0.875rem_0.625rem] text-center text-[0.75rem] font-bold text-navy";
const imgEditAltClass = "grid gap-1.25 text-[0.75rem] font-semibold";
const imgEditAltInputClass =
  "rounded-lg border border-[#dde3ec] px-2.5 py-2 font-body text-[0.75rem] font-normal";
const imgEditActionsClass = "flex justify-end";
const closeBtnClass =
  "inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-[0.5625rem] border border-admin-border bg-white px-2.5 py-1.5 font-[inherit] text-[0.75rem] font-bold text-admin-ink";

/** Fields allowed to stay empty (poster captions/alt, optional hints, etc.). */
export const ALLOW_EMPTY = new Set(["alt", "hints", "placeholder", "note"]);

function isAllowEmpty(fieldKey: string): boolean {
  for (const part of ALLOW_EMPTY) {
    if (fieldKey.includes(part)) return true;
  }
  return false;
}

/** Word boundaries around a character offset, used when double-clicking to edit. */
function wordBoundsAt(
  text: string,
  offset: number,
): { start: number; end: number } {
  const at = Math.max(0, Math.min(text.length, offset));
  let start = at;
  let end = at;
  while (start > 0 && !/\s/.test(text[start - 1])) start--;
  while (end < text.length && !/\s/.test(text[end])) end++;
  return { start, end };
}

/** Character offset inside root under the pointer, before React swaps the node. */
function offsetFromPoint(
  root: HTMLElement,
  x: number,
  y: number,
): number | null {
  const doc = root.ownerDocument as Document & {
    caretPositionFromPoint?: (
      x: number,
      y: number,
    ) => { offsetNode: Node; offset: number } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  const measure = (container: Node, offset: number) => {
    const pre = doc.createRange();
    pre.selectNodeContents(root);
    pre.setEnd(container, offset);
    return pre.toString().length;
  };
  const caret = doc.caretPositionFromPoint?.(x, y);
  if (caret && (caret.offsetNode === root || root.contains(caret.offsetNode))) {
    return measure(caret.offsetNode, caret.offset);
  }
  const range = doc.caretRangeFromPoint?.(x, y);
  if (
    range &&
    (range.startContainer === root || root.contains(range.startContainer))
  ) {
    return measure(range.startContainer, range.startOffset);
  }
  return null;
}

/** Renders RichText segments as plain spans on the public site. */
export function RichTextSpan({
  value,
  className,
}: {
  value: RichText;
  className?: string;
}) {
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
  textColorOnEdit?: string;
  /** Override how the committed string is emitted (e.g. RichText wrapper). */
  onCommit?: (value: string) => void;
};

export function EditableText({
  fieldKey,
  value,
  as: Tag = "span",
  className,
  multiline = false,
  textColorOnEdit,
  onCommit,
}: EditableTextProps) {
  const { editMode, updateField } = useEdit();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const cancelled = useRef(false);
  const initialSelection = useRef<{ start: number; end: number } | null>(null);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      if (initialSelection.current) {
        const { start, end } = initialSelection.current;
        initialSelection.current = null;
        inputRef.current.setSelectionRange(start, end);
      } else {
        inputRef.current.select();
      }
    }
  }, [editing]);

  const commit = () => {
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
    if (draft !== value) {
      if (onCommit) onCommit(draft);
      else updateField(fieldKey, draft);
    }
  };

  const onKeyDown = (
    e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      cancelled.current = true;
      e.currentTarget.blur();
    } else if (e.key === "Enter") {
      if (!multiline) {
        e.preventDefault();
        e.stopPropagation();
        commit();
      } else if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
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
        onClick={(e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDoubleClick={(e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          const offset = offsetFromPoint(
            e.currentTarget as HTMLElement,
            e.clientX,
            e.clientY,
          );
          initialSelection.current =
            offset === null ? null : wordBoundsAt(value, offset);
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
    style: textColorOnEdit ? { color: textColorOnEdit } : undefined,
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      setDraft(e.target.value);
      if (error) setError(false);
    },
    onBlur: commit,
    onKeyDown,
    onClick: (e: React.MouseEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      e.stopPropagation(),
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
      {error && (
        <span className={inlineErrorClass}>This field can’t be empty.</span>
      )}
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
  const { editMode, updateField } = useEdit();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<RichText>(value);
  const [selection, setSelection] = useState<Offsets>(null);
  const [toolbar, setToolbar] = useState<{ left: number; top: number } | null>(
    null,
  );
  const [error, setError] = useState(false);
  const rootRef = useRef<HTMLElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const cancelled = useRef(false);
  const initialSelection = useRef<{ start: number; end: number } | null>(null);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  const positionToolbar = (rect: DOMRect) => {
    const margin = 12;
    const width = toolbarRef.current?.offsetWidth ?? 300;
    const height = toolbarRef.current?.offsetHeight ?? 40;
    const left = Math.max(
      margin,
      Math.min(
        window.innerWidth - width - margin,
        rect.left + rect.width / 2 - width / 2,
      ),
    );
    const above = rect.top - height - 10;
    const top =
      above >= margin
        ? above
        : Math.min(window.innerHeight - height - margin, rect.bottom + 10);
    setToolbar({ left, top });
  };

  const refreshSelection = () => {
    const root = rootRef.current;
    if (!root) return;
    const offsets = getSelectionOffsets(root);
    const rect = getSelectionRect(root);
    setSelection(offsets);
    if (offsets && rect) positionToolbar(rect);
    else setToolbar(null);
  };

  const positionToolbarRef = useRef(positionToolbar);
  positionToolbarRef.current = positionToolbar;
  const refreshSelectionRef = useRef(refreshSelection);
  refreshSelectionRef.current = refreshSelection;

  // Entering rich-text editing focuses the field and selects the word that was
  // double-clicked, so the colour bar appears immediately.
  useEffect(() => {
    if (!editing) return;
    rootRef.current?.focus();
    requestAnimationFrame(() => {
      const root = rootRef.current;
      if (!root) return;
      if (initialSelection.current) {
        const { start, end } = initialSelection.current;
        initialSelection.current = null;
        setSelectionOffsets(root, start, end);
      } else {
        const range = document.createRange();
        range.selectNodeContents(root);
        range.collapse(false);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      refreshSelectionRef.current();
    });
  }, [editing]);

  const toolbarOpen = toolbar !== null;
  useEffect(() => {
    if (!toolbarOpen || !selection) return;
    const update = () => {
      const rect = rootRef.current ? getSelectionRect(rootRef.current) : null;
      if (rect) positionToolbarRef.current(rect);
      else setToolbar(null);
    };
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [toolbarOpen, selection]);

  /** What styling currently covers the selected characters? */
  const selectionStyle = () => {
    if (!selection) return { color: null as string | null, decorate: false };
    let color: string | null = null;
    let decorate = false;
    let cursor = 0;
    let fullColor = true;
    let fullDecorate = true;
    for (const seg of toSegments(draft)) {
      const segEnd = cursor + seg.text.length;
      if (segEnd > selection.start && cursor < selection.end) {
        if (seg.color) {
          color = seg.color;
          if (!fullColor) color = null;
        } else fullColor = false;
        if (seg.decorate) decorate = true;
        else fullDecorate = false;
      }
      cursor = segEnd;
    }
    return {
      color: fullColor ? color : null,
      decorate: fullDecorate && decorate,
    };
  };

  const applyStyle = (style: {
    color?: string | null;
    decorate?: boolean | null;
  }) => {
    const root = rootRef.current;
    if (!root || !selection) return;
    const text = root.textContent ?? "";
    const next = applyRange(
      { text, ranges: draft.ranges },
      selection.start,
      selection.end,
      style,
    );
    setDraft(next);
    setError(false);
    requestAnimationFrame(() => {
      setSelectionOffsets(root, selection.start, selection.end);
      refreshSelection();
    });
  };

  const commit = () => {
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
    if (JSON.stringify(next) !== JSON.stringify(value))
      updateField(fieldKey, next);
  };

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
        onClick={(e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onDoubleClick={(e: React.MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          const offset = offsetFromPoint(
            e.currentTarget as HTMLElement,
            e.clientX,
            e.clientY,
          );
          initialSelection.current =
            offset === null ? null : wordBoundsAt(value.text, offset);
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

  const active = selectionStyle();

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
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
        onMouseUp={refreshSelection}
        onKeyUp={refreshSelection}
        onBlur={(e: React.FocusEvent) => {
          // Ignore blur when focus moved into the floating toolbar.
          if (
            toolbar &&
            (e.relatedTarget as HTMLElement | null)?.closest(
              "[data-rt-toolbar]",
            )
          )
            return;
          commit();
        }}
        onPaste={(e: React.ClipboardEvent) => {
          e.preventDefault();
          const text = e.clipboardData.getData("text/plain");
          const root = rootRef.current;
          if (root) {
            insertPlainText(
              root,
              multiline ? text : text.replace(/\s*\n\s*/g, " "),
            );
            refreshSelection();
          }
          setError(false);
        }}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            cancelled.current = true;
            rootRef.current?.blur();
          } else if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            if (multiline) {
              const root = rootRef.current;
              if (root) {
                insertPlainText(root, "\n");
                refreshSelection();
              }
            } else {
              commit();
            }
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
      {error && (
        <span className={inlineErrorClass}>This field can’t be empty.</span>
      )}

      {toolbar && (
        <div
          ref={toolbarRef}
          data-rt-toolbar
          className={toolbarClass}
          style={{ left: toolbar.left, top: toolbar.top }}
          onMouseDown={(e) => e.preventDefault()}
        >
          {mode === "decorate" ? (
            <button
              type="button"
              className={rtBtnPrimaryClass}
              aria-pressed={active.decorate}
              onClick={() =>
                applyStyle(
                  active.decorate
                    ? { decorate: null }
                    : { color: "#087fc6", decorate: true },
                )
              }
            >
              <Palette size={14} />{" "}
              {active.decorate ? "Remove highlight" : "Highlight"}
            </button>
          ) : (
            <>
              {BRAND_SWATCHES.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={swatchClass}
                  style={{
                    background: color,
                    outline:
                      active.color === color ? "2px solid #fff" : undefined,
                    outlineOffset: "1px",
                  }}
                  title={`Colour ${color}`}
                  aria-label={`Apply colour ${color}`}
                  aria-pressed={active.color === color}
                  onClick={() => applyStyle({ color })}
                />
              ))}
              <label className={colorInputClass} title="Custom colour">
                <input
                  type="color"
                  className={colorInputFieldClass}
                  aria-label="Custom colour"
                  onChange={(e) => applyStyle({ color: e.target.value })}
                  defaultValue="#087fc6"
                />
                <Palette size={13} />
              </label>
              <button
                type="button"
                className={rtBtnClass}
                title={active.decorate ? "Remove highlight" : "Highlight"}
                aria-pressed={active.decorate}
                onClick={() =>
                  applyStyle(
                    active.decorate ? { decorate: null } : { decorate: true },
                  )
                }
              >
                Highlight
              </button>
            </>
          )}
          <button
            type="button"
            className={rtBtnClass}
            title="Clear styling"
            onClick={() => applyStyle({ color: null, decorate: null })}
          >
            <X size={14} />
          </button>
          <button
            type="button"
            className={rtBtnClass}
            title="Done editing"
            aria-label="Done editing"
            onClick={commit}
          >
            <Check size={14} />
          </button>
        </div>
      )}
    </>
  );
}

import { HERO_IMAGE_SIZES, POSTER_IMAGE_SIZES } from "@/shared/lib/imageSizes";
import { UploadError } from "@/features/admin/components/UploadError";

/** Image that reveals a centred upload card when clicked in the admin preview. */
export function EditableImage({
  fieldKey,
  image,
  className,
  priority = false,
}: {
  fieldKey: string;
  image: ImageRef;
  className?: string;
  priority?: boolean;
}) {
  const { editMode, updateField } = useEdit();
  const [open, setOpen] = useState(false);

  const upload = useUploadImage();
  const [error, setError] = useState<string | null>(null);
  const [failedFile, setFailedFile] = useState<File | null>(null);

  const onFile = (file: File) => {
    setError(null);
    setFailedFile(null);
    const original = image;
    upload
      .mutateAsync({
        file,
        onOptimistic: (preview) =>
          updateField(fieldKey, {
            ...original,
            url: preview.url,
            path: "",
            width: preview.width,
            height: preview.height,
          }),
        onRollback: () => updateField(fieldKey, original),
      })
      .then((data) => {
        updateField(fieldKey, {
          ...original,
          url: data.url,
          path: data.path,
          width: data.width,
          height: data.height,
        });
        setOpen(false);
      })
      .catch((e) => {
        setFailedFile(file);
        setError(describeActionError(e, "Upload image"));
      });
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
          <span className={imgEditPreviewClass}>
            <img src={image.url} alt="" className={imgEditPreviewImgClass} />
          </span>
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
            {upload.isPending
              ? "Uploading…"
              : `Choose a file or drop it here · max ${MAX_IMAGE_LABEL}`}
          </label>
          <label className={imgEditAltClass}>
            Alt text
            <input
              className={imgEditAltInputClass}
              value={image.alt}
              onChange={(e) =>
                updateField(fieldKey, { ...image, alt: e.target.value })
              }
            />
          </label>
          {error && (
            <UploadError
              message={error}
              canRetry={isRetryableError(upload.error)}
              onRetry={() => failedFile && onFile(failedFile)}
              onDismiss={() => {
                setError(null);
                setFailedFile(null);
              }}
            />
          )}
          <span className={imgEditActionsClass}>
            <button
              type="button"
              className={closeBtnClass}
              onClick={() => setOpen(false)}
            >
              Close
            </button>
          </span>
        </span>
      )}
    </span>
  );
}
