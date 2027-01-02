"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
} from "lucide-react";
import type { FormFieldDef } from "@/shared/content/siteContentSchema";

const RESERVED_IDS = new Set(["consent", "botField"]);

const TYPES: Array<{ value: FormFieldDef["type"]; label: string }> = [
  { value: "text", label: "Text box" },
  { value: "textarea", label: "Long text" },
  { value: "tel", label: "Phone" },
  { value: "select", label: "Dropdown" },
  { value: "radio", label: "Choice" },
  { value: "checkbox", label: "Check box" },
];

function slug(label: string, taken: string[]): string {
  const base =
    label
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .trim()
      .replace(/\s+/g, "_")
      .slice(0, 40) || "custom_field";
  let id = base;
  let n = 2;
  while (taken.includes(id) || RESERVED_IDS.has(id)) id = `${base}_${n++}`;
  return id;
}

export function FormFieldsEditor({
  fields,
  onChange,
}: {
  fields: FormFieldDef[];
  onChange: (fields: FormFieldDef[]) => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [labelDrafts, setLabelDrafts] = useState<Record<string, string>>({});
  const [labelError, setLabelError] = useState<string | null>(null);

  const add = (type: FormFieldDef["type"]) => {
    setError(null);
    setLabelError(null);
    const label = `New ${TYPES.find((t) => t.value === type)?.label.toLowerCase() ?? "field"}`;
    const field: FormFieldDef = {
      id: slug(
        label,
        fields.map((f) => f.id),
      ),
      type,
      label,
      placeholder: "",
      hint: "",
      options:
        type === "select" || type === "radio" ? ["Option 1", "Option 2"] : [],
      required: true,
      width: "full",
    };
    onChange([...fields, field]);
    setOpen(field.id);
  };

  const update = (id: string, patch: Partial<FormFieldDef>) =>
    onChange(fields.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= fields.length) return;
    const next = [...fields];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const remove = (id: string) => {
    setError(null);
    setLabelError(null);
    onChange(fields.filter((f) => f.id !== id));
    if (open === id) setOpen(null);
  };

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <span className="text-[0.625rem] font-extrabold tracking-[0.12em] text-muted uppercase">
          Add field
        </span>
        <div className="flex flex-wrap gap-1.5">
          {TYPES.map((type) => (
            <button
              key={type.value}
              type="button"
              className="inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-lg border border-admin-border bg-white px-2.75 py-1.5 font-admin-body text-[0.75rem] font-bold text-admin-ink hover:border-admin-border-strong hover:bg-admin-subtle disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => add(type.value)}
            >
              <Plus size={13} aria-hidden="true" /> {type.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="m-0 text-[0.8125rem] text-admin-danger">{error}</p>
      )}

      <div className="grid gap-2">
        {fields.map((field, i) => {
          const expanded = open === field.id;
          return (
            <div
              className="overflow-hidden rounded-[0.625rem] border border-admin-border bg-white"
              key={field.id}
            >
              <header
                className="flex cursor-pointer items-center gap-2 px-3 py-2.5 text-muted"
                onClick={() => setOpen(expanded ? null : field.id)}
              >
                {expanded ? (
                  <ChevronDown size={15} aria-hidden="true" />
                ) : (
                  <ChevronRight size={15} aria-hidden="true" />
                )}
                <strong className="min-w-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-[0.8125rem] text-admin-ink">
                  {field.label || "Untitled"}
                </strong>
                <span className="text-[0.75rem] text-muted">
                  {TYPES.find((t) => t.value === field.type)?.label} ·{" "}
                  {field.width}
                </span>
                <div
                  className="flex gap-0.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink disabled:cursor-not-allowed disabled:opacity-40"
                    title="Move up"
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink disabled:cursor-not-allowed disabled:opacity-40"
                    title="Move down"
                    disabled={i === fields.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink disabled:cursor-not-allowed disabled:opacity-40"
                    title="Delete field"
                    onClick={() => remove(field.id)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </header>
              {expanded && (
                <div className="grid gap-2.5 border-t border-admin-border bg-admin-paper p-3">
                  <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                    <span>Question label</span>
                    <input
                      className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                      value={labelDrafts[field.id] ?? field.label}
                      onChange={(e) => {
                        const next = e.target.value;
                        setLabelDrafts((d) => ({ ...d, [field.id]: next }));
                        if (next.trim()) {
                          setLabelError(null);
                          update(field.id, { label: next });
                        } else {
                          setLabelError("A question label can’t be empty.");
                        }
                      }}
                      onBlur={() => {
                        const draft = labelDrafts[field.id];
                        if (draft !== undefined && !draft.trim()) {
                          setLabelError(null);
                          setLabelDrafts((d) => {
                            const rest = { ...d };
                            delete rest[field.id];
                            return rest;
                          });
                        }
                      }}
                    />
                    {labelError &&
                      !(labelDrafts[field.id] ?? field.label).trim() && (
                        <span
                          className="text-[0.75rem] font-normal text-admin-danger"
                          role="alert"
                        >
                          {labelError}
                        </span>
                      )}
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                      <span>Type</span>
                      <select
                        className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                        value={field.type}
                        onChange={(e) => {
                          const type = e.target.value as FormFieldDef["type"];
                          update(field.id, {
                            type,
                            options:
                              (type === "select" || type === "radio") &&
                              !field.options.length
                                ? ["Option 1", "Option 2"]
                                : field.options,
                          });
                        }}
                      >
                        {TYPES.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                      <span>Width</span>
                      <select
                        className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                        value={field.width}
                        onChange={(e) =>
                          update(field.id, {
                            width: e.target.value as "full" | "half",
                          })
                        }
                      >
                        <option value="full">Full row</option>
                        <option value="half">
                          Half (side by side on desktop, stacks on mobile)
                        </option>
                      </select>
                    </label>
                  </div>
                  {field.type !== "select" &&
                    field.type !== "radio" &&
                    field.type !== "checkbox" && (
                      <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                        <span>Placeholder</span>
                        <input
                          className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                          value={field.placeholder}
                          onChange={(e) =>
                            update(field.id, { placeholder: e.target.value })
                          }
                        />
                      </label>
                    )}
                  <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                    <span>Helper hint</span>
                    <input
                      className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                      value={field.hint}
                      onChange={(e) =>
                        update(field.id, { hint: e.target.value })
                      }
                    />
                  </label>
                  {(field.type === "select" || field.type === "radio") && (
                    <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                      <span>Options (one per line)</span>
                      <textarea
                        className="min-h-16 w-full resize-y rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                        rows={3}
                        value={field.options.join("\n")}
                        onChange={(e) =>
                          update(field.id, {
                            options: e.target.value
                              .split("\n")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    </label>
                  )}
                  <label className="flex items-center gap-2 text-[0.8125rem] font-semibold">
                    <input
                      type="checkbox"
                      checked={field.required}
                      onChange={(e) =>
                        update(field.id, { required: e.target.checked })
                      }
                    />
                    <span>Required</span>
                  </label>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
