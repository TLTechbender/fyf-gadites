"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { RichText } from "@/shared/content/siteContentSchema";

export function TickerItemsEditor({
  items,
  onChange,
}: {
  items: RichText[];
  onChange: (items: RichText[]) => void;
}) {
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [error, setError] = useState<string | null>(null);

  const commitText = (i: number, text: string) => {
    onChange(items.map((item, j) => (j === i ? { text, ranges: [] } : item)));
  };

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setDrafts({});
    setError(null);
    onChange(next);
  };

  const remove = (i: number) => {
    setDrafts({});
    setError(null);
    onChange(items.filter((_, j) => j !== i));
  };

  return (
    <div className="grid gap-2">
      <div className="grid gap-2">
        {items.map((item, i) => {
          const text = drafts[i] ?? item.text;
          return (
            <div
              key={i}
              className="flex flex-wrap items-start gap-2 rounded-[0.625rem] border border-admin-border bg-white p-2.5"
            >
              <label className="grid min-w-0 flex-1 gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                <span>Item {i + 1}</span>
                <input
                  className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
                  value={text}
                  onChange={(e) => {
                    const next = e.target.value;
                    setDrafts((d) => ({ ...d, [i]: next }));
                    if (next.trim()) {
                      setError(null);
                      commitText(i, next);
                    } else {
                      setError("Ticker text can’t be empty.");
                    }
                  }}
                  onBlur={() => {
                    const draft = drafts[i];
                    if (draft !== undefined && !draft.trim()) {
                      setError(null);
                      setDrafts((d) => {
                        const rest = { ...d };
                        delete rest[i];
                        return rest;
                      });
                    }
                  }}
                />
                {error && !text.trim() && (
                  <span
                    className="text-[0.75rem] font-normal text-admin-danger"
                    role="alert"
                  >
                    {error}
                  </span>
                )}
              </label>
              <div className="flex gap-0.5 pt-5">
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
                  disabled={i === items.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink"
                  title="Delete ticker item"
                  onClick={() => remove(i)}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <div>
        <button
          type="button"
          className="inline-flex cursor-pointer items-center justify-center gap-1.75 rounded-lg border border-admin-border bg-white px-3.75 py-2.25 font-admin-body text-[0.8125rem] font-bold text-admin-ink hover:border-admin-border-strong hover:bg-admin-subtle"
          onClick={() => {
            setDrafts({});
            setError(null);
            onChange([...items, { text: "NEW ITEM", ranges: [] }]);
          }}
        >
          <Plus size={14} aria-hidden="true" /> Add item
        </button>
      </div>
    </div>
  );
}
