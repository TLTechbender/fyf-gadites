"use client";

import { useState } from "react";
import { Crosshair, Search } from "lucide-react";
import type { ImageRef, SiteContent } from "@/content/schema";
import { getAtPath } from "@/lib/utils";
import { fieldGroups, type FieldDef } from "./field-config";
import { ImageField } from "./ImageField";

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
    .filter((group) => group.fields.length > 0);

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

    if (field.type === "select") {
      return (
        <label key={field.path} className="a-field">
          <span>{field.label}</span>
          <select
            className="a-select"
            value={String(value ?? "")}
            onChange={(e) => onChange(field.path, e.target.value)}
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
        field.type === "lines" ? ((value as string[]) ?? []).join("\n") : String(value ?? "");
      return (
        <label key={field.path} className="a-field">
          <span>{field.label}</span>
          <textarea
            className="a-textarea"
            rows={field.type === "lines" ? 4 : 3}
            value={textValue}
            onChange={(e) =>
              onChange(field.path, field.type === "lines" ? e.target.value.split("\n") : e.target.value)
            }
          />
          {field.type === "lines" && <span className="a-tiny a-muted">One option per line.</span>}
        </label>
      );
    }

    return (
      <label key={field.path} className="a-field">
        <span>{field.label}</span>
        <input
          className="a-input"
          value={String(value ?? "")}
          onChange={(e) => onChange(field.path, e.target.value)}
        />
      </label>
    );
  };

  return (
    <div className="a-fields">
      <div className="a-search">
        <Search size={15} aria-hidden="true" />
        <input
          placeholder="Search fields…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Search fields"
        />
      </div>
      {groups.length === 0 && <p className="a-muted a-empty">No fields match “{filter}”.</p>}
      {groups.map((group) => (
        <section key={group.id} className="a-group">
          <header className="a-group-head">
            <h3>{group.title}</h3>
            {group.anchor && onLocate && (
              <button
                type="button"
                className="a-icon-btn"
                title="Show this section in the preview"
                onClick={() => onLocate(group.anchor!)}
              >
                <Crosshair size={15} aria-hidden="true" />
              </button>
            )}
          </header>
          <div className="a-group-body">{group.fields.map(renderField)}</div>
        </section>
      ))}
    </div>
  );
}
