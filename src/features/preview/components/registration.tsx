"use client";

import { useMemo, useState } from "react";
import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRight, Check, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import type { FormFieldDef, SiteContent } from "@/shared/content/siteContentSchema";
import { useRegistration } from "@/features/preview/lib/queries/usePreviewRegistration";
import { buildRegistrationSchema, type DynamicFormValues } from "@/features/landing/lib/registrationFormSchema";
import { Confetti } from "@/features/landing/components/confetti";
import { EditableRichText, EditableText } from "./editable";
import { useEdit } from "@/features/preview/lib/editContext";

const fieldError = "block text-[0.625rem] leading-[1.6] text-[#b42332]";
const labelBase =
  "text-[0.6875rem] font-bold max-tablet:text-[0.625rem] max-phone:text-[0.6875rem]";
const inputBase =
  "w-full min-w-0 rounded-md border border-[#dde3ec] bg-white px-3 py-3.25 text-[0.75rem] text-navy placeholder:text-[#8b92a1] [transition:border-color_0.2s,box-shadow_0.2s] focus:border-[#1598e8] focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none [&[aria-invalid=true]]:border-[#b42332] max-phone:px-2.5 max-phone:py-3 max-phone:placeholder:text-[0.75rem]";
const textInput = `${inputBase} max-phone:text-[1rem]`;
const selectInput = `${inputBase} h-11 max-phone:h-11.75 max-phone:text-[0.75rem]`;
const formCardBase =
  "rounded-2xl border border-[#e1e6ed] bg-white p-7.5 shadow-[0_0.875rem_2.5rem_#101c4908] max-laptop:p-6.25 max-tablet:p-5.5 max-phone:rounded-xl max-phone:px-5 max-phone:py-6";
const submitBase =
  "inline-flex items-center justify-between gap-5 rounded-[0.4375rem] border-0 mt-0.5 w-full px-5 py-4 text-[0.6875rem] leading-normal font-extrabold tracking-[0.025rem] [transition:transform_0.2s,box-shadow_0.2s,background_0.2s]";
const submitDisabledClass =
  "border-[#d5dbe4] bg-[#e9edf2] text-muted opacity-100 cursor-not-allowed shadow-none transform-none";
const submitEnabledClass =
  "bg-yellow text-navy hover:transform-[translateY(-0.1875rem)] hover:bg-[#ffe24e] hover:shadow-[0_0.4375rem_#101c491f] active:transform-[translateY(0.0625rem)] active:shadow-none";

function FormField({
  id,
  label,
  hint,
  error,
  children,
}: {
  id?: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {id ? (
        <label htmlFor={id} className={labelBase}>
          {label} <span className="text-[#b42332]">*</span>
        </label>
      ) : (
        <div className="text-[0.8125rem] font-bold">
          {label} <span className="text-[#b42332]">*</span>
        </div>
      )}
      {children}
      {hint && (
        <span className="-mt-0.5 text-[0.5625rem] leading-[1.6] text-[#697287] max-phone:text-[0.5625rem]">
          {hint}
        </span>
      )}
      {error && <span className={fieldError}>{error}</span>}
    </div>
  );
}

/** Pairs consecutive half-width fields into a 2-column row, full-width fields stand alone. */
function renderFieldRows(
  fields: FormFieldDef[],
  register: ReturnType<typeof useForm<DynamicFormValues>>["register"],
  errors: FieldErrors<DynamicFormValues>,
) {
  const rows: React.ReactNode[] = [];
  let halfRow: FormFieldDef[] = [];

  const flushHalf = (key: string) => {
    if (!halfRow.length) return;
    rows.push(
      <div className="grid grid-cols-[1fr_1fr] gap-4 max-tablet:gap-2.5 max-phone:gap-3" key={key}>
        {halfRow.map((f) => (
          <FieldWithError key={f.id} field={f} register={register} error={errors[f.id]?.message} />
        ))}
      </div>,
    );
    halfRow = [];
  };

  fields.forEach((field, i) => {
    if (field.width === "half" && field.type !== "radio" && field.type !== "checkbox" && field.type !== "textarea") {
      halfRow.push(field);
      if (halfRow.length === 2) flushHalf(`row-${i}`);
      return;
    }
    flushHalf(`before-${i}`);
    rows.push(
      <FieldWithError key={field.id} field={field} register={register} error={errors[field.id]?.message} />,
    );
  });
  flushHalf("tail");
  return rows;
}

function FieldWithError({
  field,
  register,
  error,
}: {
  field: FormFieldDef;
  register: ReturnType<typeof useForm<DynamicFormValues>>["register"];
  error?: string;
}) {
  const id = `ff-${field.id}`;
  const common = register(field.id);

  if (field.type === "textarea") {
    return (
      <FormField id={id} label={field.label} hint={field.hint} error={error}>
        <textarea
          id={id}
          rows={3}
          maxLength={2000}
          placeholder={field.placeholder}
          className={`${textInput} min-h-23 resize-y`}
          {...common}
        />
      </FormField>
    );
  }
  if (field.type === "select") {
    return (
      <FormField id={id} label={field.label} hint={field.hint} error={error}>
        <select id={id} className={selectInput} {...common}>
          <option value="" disabled>{field.placeholder || "Select an option"}</option>
          {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </FormField>
    );
  }
  if (field.type === "radio") {
    return (
      <fieldset className="m-0 border-0 p-0">
        <legend className={labelBase}>
          {field.label} {field.required && <span className="text-[#b42332]">*</span>}
        </legend>
        <div className="mt-3 flex gap-8.75">
          {field.options.map((o) => (
            <label key={o} className="flex cursor-pointer items-center gap-2 text-[0.75rem]">
              <input type="radio" value={o} className="h-4 w-4 shrink-0 accent-blue" {...common} /> {o}
            </label>
          ))}
        </div>
        {error && <span className={fieldError}>{error}</span>}
      </fieldset>
    );
  }
  if (field.type === "checkbox") {
    return (
      <div>
        <label className="flex cursor-pointer items-start gap-2.5">
          <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-blue" {...common} />
          <span className="text-[0.625rem] leading-[1.8] text-[#62687b] max-phone:text-[0.625rem]">
            {field.label} {field.required && <b className="text-blue">*</b>}
          </span>
        </label>
        {error && <span className={fieldError}>{error}</span>}
      </div>
    );
  }
  return (
    <FormField id={id} label={field.label} hint={field.hint} error={error}>
      <input
        id={id}
        type={field.type === "tel" ? "tel" : "text"}
        maxLength={field.type === "tel" ? 30 : 500}
        placeholder={field.placeholder}
        className={textInput}
        {...common}
      />
    </FormField>
  );
}

export function Registration({ content }: { content: SiteContent }) {
  const { registration } = content;
  const { form } = registration;
  const { editMode } = useEdit();
  const [success, setSuccess] = useState(false);
  const registerMutation = useRegistration();

  const schema = useMemo(() => buildRegistrationSchema(form.fields), [form.fields]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DynamicFormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    reValidateMode: "onChange",
    defaultValues: { consent: false, botField: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    if (editMode) return;
    try {
      await registerMutation.mutateAsync(values);
      setSuccess(true);
    } catch {
      // mutation error is shown below the submit button
    }
  });

  const submitDisabled = editMode || isSubmitting;

  return (
    <section
      className="mx-auto grid w-[min(73.75rem,100%-6rem)] grid-cols-[0.87fr_1.13fr] items-start gap-22.5 py-25 max-laptop:w-[calc(100%-4rem)] max-laptop:gap-12.5 max-tablet:w-[calc(100%-2.75rem)] max-tablet:grid-cols-[0.8fr_1.2fr] max-tablet:gap-7.5 max-tablet:py-16.25 max-phone:w-[calc(100%-2.5rem)] max-phone:grid-cols-1 max-phone:gap-7.5 max-phone:py-13.75"
      id="register"
    >
      <div className="pt-3.25 max-phone:pt-0">
        <span className="flex items-center gap-2.25 text-[0.5625rem] font-extrabold tracking-[0.090625rem] text-[#0869ad] max-tablet:text-[0.5rem] max-tablet:tracking-[0.05625rem] max-phone:text-[0.48125rem] max-phone:tracking-[0.0625rem]">
          <EditableText fieldKey="registration.eyebrow" value={registration.eyebrow} />
        </span>
        <h2 className="mt-5 font-heading text-[4.25rem] leading-[0.99] font-extrabold tracking-[-0.0625rem] max-laptop:text-[3.75rem] max-tablet:text-[3.0625rem] max-phone:text-[3.875rem]">
          <EditableRichText
            fieldKey="registration.heading"
            value={registration.heading}
            mode="decorate"
            multiline
          />
        </h2>
        <p className="mt-5.5 max-w-85 text-[0.8125rem] leading-[1.9] text-[#62687b] max-tablet:text-[0.75rem] max-phone:mt-5 max-phone:max-w-none max-phone:text-[0.75rem] max-phone:leading-[1.9]">
          <EditableText fieldKey="registration.paragraph" value={registration.paragraph} multiline />
        </p>
        <div className="mt-8 grid gap-6.25 max-phone:mt-6.25 max-phone:gap-4.25">
          {registration.steps.map((step, i) => (
            <div key={i} className="flex items-center gap-3.75 max-tablet:gap-2.5 max-phone:gap-3.25">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#eaf5fd] text-[0.6875rem] font-bold text-[#0869ad] max-tablet:shrink-0">
                <EditableText fieldKey={`registration.steps.${i}.number`} value={step.number} />
              </span>
              <p className="text-[0.6875rem] leading-[1.8] text-[#62687b] max-tablet:text-[0.625rem] max-phone:text-[0.625rem]">
                <b className="text-[0.75rem] font-bold text-navy max-tablet:text-[0.6875rem] max-phone:text-[0.75rem]">
                  <EditableText fieldKey={`registration.steps.${i}.title`} value={step.title} />
                </b>
                <br />
                <EditableText fieldKey={`registration.steps.${i}.text`} value={step.text} />
              </p>
            </div>
          ))}
        </div>
        <div className="mt-8.75 flex max-w-85 items-start gap-3 border-t border-[#e0e4e8] pt-6 text-[#07857d] max-phone:mt-6 max-phone:max-w-none max-phone:pt-4.5">
          <ShieldCheck size={23} aria-hidden="true" className="shrink-0" />
          <p className="text-[0.6875rem] leading-[1.8] text-[#62687b]">
            <EditableText fieldKey="registration.privacyText" value={registration.privacyText} multiline />
          </p>
        </div>
        <div
          className="relative mt-16 ml-11.25 inline-block font-heading text-[3.25rem] leading-[0.9] font-bold text-muted italic transform-[rotate(-9deg)] max-tablet:ml-6.25 max-tablet:text-[2.8125rem] max-phone:hidden"
          aria-hidden="true"
        >
          <EditableText fieldKey="registration.doodleLine1" value={registration.doodleLine1} />
          <br />
          <span className="text-blue">
            <EditableText fieldKey="registration.doodleLine2" value={registration.doodleLine2} />
          </span>{" "}
          <Sparkles
            className="absolute top-3.75 -right-15 text-teal max-tablet:-right-10"
            width={35}
            height={35}
          />
        </div>
      </div>

      <div className={formCardBase}>
        <div className="mb-6.25 flex items-center gap-3 border-b border-[#edf0f3] pb-6.25 max-tablet:gap-2.5 max-phone:mb-5.75 max-phone:pb-5.5">
          <span
            className="grid h-9.75 w-9.75 place-items-center rounded-[0.625rem] bg-[#eaf5fd] text-blue max-tablet:h-8.25 max-tablet:w-8.25 max-phone:h-9.25 max-phone:w-9.25"
            aria-hidden="true"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="m12 1 2.7 8.3L23 12l-8.3 2.7L12 23l-2.7-8.3L1 12l8.3-2.7L12 1Z" fill="currentColor" />
            </svg>
          </span>
          <div>
            <h3 className="text-[1.25rem] font-extrabold tracking-[-0.0375rem] max-tablet:text-[1.0625rem] max-phone:text-[1.25rem]">
              {form.title}
            </h3>
            <p className="mt-1 text-[0.6875rem] text-[#6c7281]">{form.subtitle}</p>
          </div>
          <span className="ml-auto rounded-sm bg-[#fff6cb] px-2.25 py-1.5 text-[0.5625rem] font-extrabold whitespace-nowrap max-tablet:hidden">
            {form.tag}
          </span>
        </div>

        {success ? (
          <div
            className="flex min-h-127.5 flex-col items-center justify-center gap-5.75 text-center max-phone:min-h-117.5"
            role="status"
          >
            <Confetti active />
            <span className="grid h-19 w-19 place-items-center rounded-full bg-[#def3ee] text-[#00867d]">
              <Check size={36} aria-hidden="true" />
            </span>
            <h3 className="text-[2rem] font-extrabold tracking-[-0.0625rem] max-phone:text-[1.6875rem]">You’re in!</h3>
            <p className="max-w-85 text-[0.875rem] leading-[1.8] text-[#62687b]">Your registration was received. Join the WhatsApp community to meet your Trybe.</p>
            <a
              className="inline-flex items-center justify-center gap-3 rounded-[0.4375rem] border-0 bg-yellow px-6.25 py-4.75 text-[0.625rem] leading-normal font-extrabold tracking-[0.025rem] text-navy [transition:transform_0.2s,box-shadow_0.2s,background_0.2s] hover:transform-[translateY(-0.1875rem)] hover:bg-[#ffe24e] hover:shadow-[0_0.4375rem_#101c491f] active:transform-[translateY(0.0625rem)] active:shadow-none max-phone:gap-2.25 max-phone:px-3.25 max-phone:py-4.25 max-phone:text-[0.5625rem]"
              href={registration.whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              JOIN THE WHATSAPP GROUP <ArrowUpRight size={20} aria-hidden="true" />
            </a>
          </div>
        ) : (
          <form name="fyf-registration" noValidate onSubmit={onSubmit}>
            <p hidden>
              <label>Leave this empty <input tabIndex={-1} autoComplete="off" {...register("botField")} /></label>
            </p>
            <fieldset
              className="m-0 grid min-w-0 gap-5.25 border-0 p-0 max-phone:gap-5.5"
              disabled={editMode || isSubmitting}
            >
              <legend className="sr-only">{form.legend}</legend>
              <p className="m-0 mb-3 text-[0.6875rem] font-semibold text-muted">{form.requiredNote}</p>
              {renderFieldRows(form.fields, register, errors)}
              <div className="flex items-start gap-2.25 rounded-md bg-[#f5f8fb] p-3.25 text-[#65738b]">
                <LockKeyhole size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                <p className="text-[0.625rem] leading-[1.8] text-muted max-phone:text-[0.625rem]">{form.privacyNote}</p>
              </div>
              <div>
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 accent-blue"
                    {...register("consent")}
                  />
                  <span className="text-[0.625rem] leading-[1.8] text-[#62687b] max-phone:text-[0.625rem]">
                    {form.consentLabel} <b className="text-blue">*</b>
                  </span>
                </label>
                {errors.consent && <span className={fieldError}>{errors.consent.message}</span>}
              </div>
              {registerMutation.isError && (
                <p
                  className="m-0 block rounded-md border border-[#eec6cc] bg-[#fff0f0] p-3.25 text-[0.75rem] leading-[1.7] text-[#a12232]"
                  role="alert"
                >
                  {registerMutation.error instanceof Error
                    ? registerMutation.error.message
                    : "Something went wrong. Please try again."}
                </p>
              )}
              <button
                className={`${submitBase} ${submitDisabled ? submitDisabledClass : submitEnabledClass}`}
                type="submit"
              >
                {isSubmitting ? "SUBMITTING…" : form.submitLabel}{" "}
                <ArrowUpRight size={20} aria-hidden="true" />
              </button>
              <p
                className="-mt-2.25 text-center text-[0.5625rem] leading-[1.6] text-[#697287] max-phone:text-[0.5625rem]"
                role="status"
              >
                {form.bottomText}
              </p>
            </fieldset>
          </form>
        )}
      </div>
    </section>
  );
}
