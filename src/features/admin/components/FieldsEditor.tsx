"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Crosshair, Search } from "lucide-react";
import type {
  ImageRef,
  RichText,
  SiteContent,
} from "@/shared/content/siteContentSchema";
import { getAtPath } from "@/shared/lib/pathUtils";
import { fieldGroups, type FieldDef } from "../lib/field-config";
import { FormFieldsEditor } from "./FormFieldsEditor";
import { GalleryPostersEditor } from "./GalleryPostersEditor";
import { ImageField } from "./ImageField";
import { TickerItemsEditor } from "./TickerItemsEditor";

export function FieldsEditor({
  content,
  onChange,
  onLocate,
}: {
  content: SiteContent;
  onChange: (path: string, value: unknown) => void;
  onLocate?: (anchor: string) => void;
}) {
  const [filter, setFilter] = useState("");
  const { control } = useForm<SiteContent>({ mode: "onBlur" });
  const query = filter.trim().toLowerCase();

  const groups = fieldGroups
    .map((group) => ({
      ...group,
      fields: group.fields.filter(
        (field) =>
          !query ||
          field.label.toLowerCase().includes(query) ||
          field.path.toLowerCase().includes(query),
      ),
    }))
    .filter(
      (group) =>
        group.fields.length > 0 ||
        (group.id === "ticker" && (!query || "ticker".includes(query))),
    );

  const renderField = (field: FieldDef) => {
    const value = getAtPath(content, field.path);

    if (field.type === "image") {
      return (
        <ImageField
          key={field.path}
          label={field.label}
          image={value as ImageRef}
          onChange={(image) => onChange(field.path, image)}
        />
      );
    }

    return (
      <Controller
        key={field.path}
        control={control}
        name={field.path as never}
        render={({ field: rhf }) => {
          const commit = (next: unknown) => {
            rhf.onChange(next);
            onChange(field.path, next);
          };

          if (field.type === "rich") {
            const rt = value as RichText;
            return (
              <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                <span>{field.label}</span>
                <textarea
                  className="min-h-16 w-full resize-y rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
                  rows={3}
                  value={rt?.text ?? ""}
                  onChange={(e) => {
                    const text = e.target.value;
                    if (!text.trim()) return;
                    commit({ text, ranges: [] });
                  }}
                />
                <span className="text-[0.75rem] text-muted">
                  Select text in Visual mode to colour or decorate it.
                </span>
              </label>
            );
          }

          if (field.type === "select") {
            return (
              <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                <span>{field.label}</span>
                <select
                  className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
                  {...rhf}
                  value={String(value ?? "")}
                  onChange={(e) => commit(e.target.value)}
                >
                  {field.options?.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            );
          }

          if (field.type === "textarea" || field.type === "lines") {
            const textValue =
              field.type === "lines"
                ? ((value as string[]) ?? []).join("\n")
                : String(value ?? "");
            return (
              <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
                <span>{field.label}</span>
                <textarea
                  className="min-h-16 w-full resize-y rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
                  rows={field.type === "lines" ? 4 : 3}
                  value={textValue}
                  onChange={(e) =>
                    commit(
                      field.type === "lines"
                        ? e.target.value.split("\n")
                        : e.target.value,
                    )
                  }
                />
                {field.type === "lines" && (
                  <span className="text-[0.75rem] text-muted">
                    One option per line.
                  </span>
                )}
              </label>
            );
          }

          return (
            <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
              <span>{field.label}</span>
              <input
                className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 font-admin-body text-[0.8125rem] font-normal text-admin-ink transition-[border-color,box-shadow] duration-150 ease-linear focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none"
                value={String(value ?? "")}
                onChange={(e) => {
                  if (!e.target.value.trim()) return;
                  commit(e.target.value);
                }}
              />
            </label>
          );
        }}
      />
    );
  };

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto pr-1 shrink-0">
      <div className="flex items-center gap-2 rounded-lg border border-admin-border bg-white px-2.75 text-muted">
        <Search size={15} aria-hidden="true" />
        <input
          className="flex-1 border-0 bg-transparent py-2.25 font-admin-body text-[0.8125rem] text-admin-ink outline-none"
          placeholder="Search fields…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Search fields"
        />
      </div>
      {groups.length === 0 && (
        <p className="py-7 text-center text-muted">
          No fields match “{filter}”.
        </p>
      )}
      {groups.map((group) => (
        <section
          key={group.id}
          className="rounded-xl border border-admin-border bg-admin-surface"
        >
          <header className="sticky top-0 z-2 flex items-center justify-between gap-2.5 rounded-t-xl border-b border-admin-border bg-white/94 px-3.5 py-2.75 backdrop-blur-sm">
            <h3 className="m-0 text-[0.8125rem] font-extrabold tracking-[0.02em] text-navy">
              {group.title}
            </h3>
            {group.anchor && onLocate && (
              <button
                type="button"
                className="grid h-7.5 w-7.5 shrink-0 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent text-muted hover:bg-admin-subtle hover:text-admin-ink"
                title="Show this section in the preview"
                onClick={() => onLocate(group.anchor!)}
              >
                <Crosshair size={15} aria-hidden="true" />
              </button>
            )}
          </header>
          <div className="grid gap-3 p-3.5">
            {group.fields.map(renderField)}
            {group.id === "ticker" && (
              <TickerItemsEditor
                items={content.ticker}
                onChange={(items) => onChange("ticker", items)}
              />
            )}
            {group.id === "gallery" && (
              <div className="mt-1 grid gap-3 border-t border-admin-border pt-3.5">
                <h4 className="m-0 text-[0.75rem] font-extrabold tracking-[0.02em] text-navy uppercase">
                  Gallery posters
                </h4>
                <GalleryPostersEditor
                  posters={content.gallery.posters}
                  onChange={(posters) => onChange("gallery.posters", posters)}
                />
              </div>
            )}
            {group.id === "registration" && (
              <div className="mt-1 grid gap-3 border-t border-admin-border pt-3.5">
                <h4 className="m-0 text-[0.75rem] font-extrabold tracking-[0.02em] text-navy uppercase">
                  Form questions
                </h4>
                <FormFieldsEditor
                  fields={content.registration.form.fields}
                  onChange={(fields) =>
                    onChange("registration.form.fields", fields)
                  }
                />
              </div>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
