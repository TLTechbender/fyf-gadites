import { z } from "zod";
import type { FormFieldDef } from "@/shared/content/siteContentSchema";

export type DynamicFormValues = Record<string, string | boolean>;

function fieldValidator(field: FormFieldDef): z.ZodTypeAny {
  if (field.type === "checkbox") {
    return field.required
      ? z.literal(true, { message: `${field.label} is required.` })
      : z.boolean();
  }

  let base = z.string().trim().max(2000, `${field.label} is too long.`);
  if (field.type === "tel") {
    base = base.regex(
      /^\+?[0-9][0-9\s-]{6,28}$/,
      "Enter a valid number with country code.",
    );
  }
  if (field.required) {
    base = base.min(1, `Enter ${field.label.toLowerCase()}.`);
  } else {
    return base.optional().default("");
  }
  return base;
}

/**
 * Builds the public form validator from the current edition's field list.
 * Used by both the browser (RHF zodResolver) and /api/registrations so they
 * can never drift apart.
 */
export function buildRegistrationSchema(fields: FormFieldDef[]) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const field of fields) {
    if (field.id === "consent" || field.id === "botField") continue;
    shape[field.id] = fieldValidator(field);
  }
  shape.consent = z
    .boolean()
    .refine((v) => v === true, "Please agree before submitting.");
  shape.botField = z.string();
  return z.object(shape) as z.ZodType<DynamicFormValues, DynamicFormValues>;
}

export function formErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
