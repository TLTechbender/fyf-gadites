"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { ArrowUpRight, LockKeyhole, Sparkles } from "lucide-react";
import type {
  FormFieldDef,
  SiteContent,
} from "@/shared/content/siteContentSchema";
import type { DynamicFormValues } from "@/features/landing/lib/registrationFormSchema";
import { useRegistrationForm } from "../hooks/useRegistrationForm";
import {
  EASE,
  SPRING,
  errorSlide,
  fieldEnter,
  formCardEnter,
  symbolPop,
  tagPop,
  successEnter,
  successIconPop,
} from "../lib/motionVariants";
import { useRevealInView } from "../hooks/useRevealInView";
import { Confetti } from "./confetti";

const fieldError = "block text-[0.625rem] leading-[1.6] text-admin-danger";
const submitError =
  "block rounded-md border border-[#eec6cc] bg-admin-danger-soft p-3.25 text-[0.75rem] leading-[1.7] text-[#a12232]";
const inputBase =
  "w-full min-w-0 rounded-md border border-[#dde3ec] bg-white px-3 py-3.25 text-[0.75rem] text-navy placeholder:text-[#8b92a1] [transition:border-color_0.2s,box-shadow_0.2s] focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none [&[aria-invalid=true]]:border-admin-danger max-phone:px-2.5 max-phone:py-3 max-phone:placeholder:text-[0.75rem]";
const textInput = `${inputBase} max-phone:text-[1rem]`;
const selectInput = `${inputBase} h-11 max-phone:h-11.75 max-phone:text-[0.75rem]`;
const labelBase =
  "text-[0.6875rem] font-bold max-tablet:text-[0.625rem] max-phone:text-[0.6875rem]";
const formCardBase =
  "rounded-2xl border border-[#e1e6ed] bg-white p-7.5 shadow-[0_0.875rem_2.5rem_#101c4908] max-laptop:p-6.25 max-tablet:p-5.5 max-phone:rounded-xl max-phone:px-5 max-phone:py-6";

function AnimatedError({
  id,
  error,
  className = fieldError,
}: {
  id?: string;
  error?: string | null;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence>
      {error && (
        <motion.span
          key={error}
          id={id}
          role="alert"
          className={className}
          variants={errorSlide}
          initial={reduced ? false : "hidden"}
          animate="visible"
          exit={reduced ? undefined : "hidden"}
          transition={{ duration: 0.22, ease: EASE }}
        >
          {error}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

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
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {id ? (
        <label htmlFor={id} className={labelBase}>
          {label}{" "}
          <span aria-hidden="true" className="text-admin-danger">
            *
          </span>
        </label>
      ) : (
        <div className="text-[0.8125rem] font-bold">
          {label}{" "}
          <span aria-hidden="true" className="text-admin-danger">
            *
          </span>
        </div>
      )}
      {children}
      {hint && (
        <span
          className="-mt-0.5 text-[0.5625rem] leading-[1.6] text-[#697287] max-phone:text-[0.5625rem]"
          id={`${id}-hint`}
        >
          {hint}
        </span>
      )}
      <AnimatedError id={id ? `${id}-error` : undefined} error={error} />
    </div>
  );
}

type Register = UseFormRegister<DynamicFormValues>;

function FieldControl({
  field,
  register,
  error,
}: {
  field: FormFieldDef;
  register: Register;
  error?: string;
}) {
  const id = `ff-${field.id}`;
  const common = register(field.id);
  const aria = {
    ...common,
    "aria-invalid": Boolean(error),
    "aria-required": field.required,
    "aria-describedby":
      [field.hint ? `${id}-hint` : "", error ? `${id}-error` : ""]
        .filter(Boolean)
        .join(" ") || undefined,
  };

  if (field.type === "textarea") {
    return (
      <FormField id={id} label={field.label} hint={field.hint} error={error}>
        <textarea
          id={id}
          rows={3}
          maxLength={2000}
          placeholder={field.placeholder}
          className={`${textInput} min-h-23 resize-y`}
          {...aria}
        />
      </FormField>
    );
  }
  if (field.type === "select") {
    return (
      <FormField id={id} label={field.label} hint={field.hint} error={error}>
        <select id={id} className={selectInput} {...aria}>
          <option value="" disabled>
            {field.placeholder || "Select an option"}
          </option>
          {field.options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </FormField>
    );
  }
  if (field.type === "radio") {
    return (
      <fieldset className="m-0 border-0 p-0" aria-invalid={Boolean(error)}>
        <legend className={labelBase}>
          {field.label}{" "}
          {field.required && (
            <span aria-hidden="true" className="text-admin-danger">
              *
            </span>
          )}
        </legend>
        <div className="mt-3 flex gap-8.75">
          {field.options.map((o) => (
            <label
              key={o}
              className="flex cursor-pointer items-center gap-2 text-[0.75rem]"
            >
              <input
                type="radio"
                value={o}
                className="h-4 w-4 shrink-0 accent-blue"
                {...aria}
              />{" "}
              {o}
            </label>
          ))}
        </div>
        <AnimatedError error={error} />
      </fieldset>
    );
  }
  if (field.type === "checkbox") {
    return (
      <div>
        <label className="flex cursor-pointer items-start gap-2.5">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 shrink-0 accent-blue"
            {...aria}
          />
          <span className="text-[0.625rem] leading-[1.8] text-[#62687b] max-phone:text-[0.625rem]">
            {field.label}{" "}
            {field.required && (
              <b aria-hidden="true" className="text-blue">
                *
              </b>
            )}
          </span>
        </label>
        <AnimatedError error={error} />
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
        {...aria}
      />
    </FormField>
  );
}

function FieldCascade({
  fields,
  register,
  errors,
  inView,
}: {
  fields: FormFieldDef[];
  register: Register;
  errors: FieldErrors<DynamicFormValues>;
  inView: boolean;
}) {
  const reduced = useReducedMotion();
  const rows: ReactNode[] = [];
  let halfRow: FormFieldDef[] = [];
  let index = 0;

  const item = (node: ReactNode, key: string, i: number) => (
    <motion.div
      key={key}
      variants={fieldEnter}
      initial={reduced ? false : "hidden"}
      animate={reduced ? undefined : inView ? "visible" : "hidden"}
      transition={{ duration: 0.42, delay: 0.22 + i * 0.045, ease: EASE }}
    >
      {node}
    </motion.div>
  );

  const flush = (key: string) => {
    if (!halfRow.length) return;
    const pair = halfRow;
    halfRow = [];
    rows.push(
      item(
        <div
          className={`grid gap-4 max-tablet:gap-2.5 max-phone:gap-3 ${pair.length === 2 ? "grid-cols-[1fr_1fr] max-phone:grid-cols-1" : "grid-cols-1"}`}
        >
          {pair.map((f) => (
            <FieldControl
              key={f.id}
              field={f}
              register={register}
              error={errors[f.id]?.message}
            />
          ))}
        </div>,
        key,
        index++,
      ),
    );
  };

  fields.forEach((field, i) => {
    if (
      field.width === "half" &&
      !["radio", "checkbox", "textarea"].includes(field.type)
    ) {
      halfRow.push(field);
      if (halfRow.length === 2) flush(`row-${i}`);
      return;
    }
    flush(`before-${i}`);
    rows.push(
      item(
        <FieldControl
          field={field}
          register={register}
          error={errors[field.id]?.message}
        />,
        field.id,
        index++,
      ),
    );
  });
  flush("tail");
  return <>{rows}</>;
}

export function RegistrationForm({ content }: { content: SiteContent }) {
  const { form, whatsappUrl } = content.registration;
  const reduced = useReducedMotion();
  const { ref, inView } = useRevealInView<HTMLDivElement>(0.15);
  const {
    register,
    handleSubmit,
    errors,
    isSubmitting,
    isSuccess,
    submitError: submitErrorMessage,
    isValid,
  } = useRegistrationForm({ fields: form.fields });
  const submitDisabled = isSubmitting || !isValid;
  const showHint = !isValid && !isSubmitting;

  const cardRef = useRef<HTMLDivElement>(null);
  const [lockedHeight, setLockedHeight] = useState<number | undefined>(
    undefined,
  );
  useEffect(() => {
    if (isSuccess) {
      setLockedHeight(cardRef.current?.offsetHeight);
    } else {
      setLockedHeight(undefined);
    }
  }, [isSuccess]);

  const submitTone = isSubmitting
    ? "bg-yellow text-navy opacity-70 cursor-wait shadow-none transform-none"
    : submitDisabled
      ? "border-[#d5dbe4] bg-[#e9edf2] text-muted opacity-100 cursor-not-allowed shadow-none transform-none"
      : "bg-yellow text-navy hover:transform-[translateY(-0.1875rem)] hover:bg-[#ffe24e] hover:shadow-[0_0.4375rem_#101c491f] active:transform-[translateY(0.0625rem)] active:shadow-none";

  return (
    <motion.div
      ref={(node) => {
        ref(node);
        cardRef.current = node;
      }}
      className={`${formCardBase}${isSuccess ? " flex flex-col" : ""}`}
      variants={formCardEnter}
      initial={reduced ? false : "hidden"}
      animate={reduced ? undefined : inView ? "visible" : "hidden"}
      style={{ transformPerspective: 1000, minHeight: lockedHeight }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <AnimatePresence mode="wait">
        {isSuccess ? (
          <motion.div
            key="success"
            className="flex min-h-127.5 w-full flex-1 flex-col items-center justify-center gap-5.75 text-center max-phone:min-h-117.5"
            role="status"
            variants={successEnter}
            initial={reduced ? false : "hidden"}
            animate="visible"
            exit={reduced ? undefined : "exit"}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <Confetti active />
            <motion.span
              className="inline-flex items-center gap-1.75 rounded-full border border-[#f0df86] bg-[#fff6cb] px-3.25 py-1.75 text-[0.5625rem] font-extrabold tracking-[0.075rem] text-[#5c4a00] uppercase"
              variants={tagPop}
              initial={reduced ? false : "hidden"}
              animate="visible"
              transition={{ ...SPRING, delay: 0.04 }}
            >
              <Sparkles
                size={13}
                aria-hidden="true"
                className="flex-none text-[#b28a00]"
              />
              OFFICIAL CONFIRMATION · {content.nav.brandMain}{" "}
              {content.nav.brandEdition}
            </motion.span>
            <motion.span
              className="grid h-19 w-19 place-items-center rounded-full bg-admin-teal-soft text-admin-teal"
              variants={successIconPop}
              initial={reduced ? false : "hidden"}
              animate="visible"
              transition={{ ...SPRING, delay: 0.08 }}
            >
              <svg
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <motion.path
                  d="m5 13 4 4L19 7"
                  initial={reduced ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, delay: 0.2, ease: EASE }}
                />
              </svg>
            </motion.span>
            <h3 className="text-[2rem] font-extrabold tracking-[-0.0625rem] max-phone:text-[1.6875rem]">
              You’re in!
            </h3>
            <p className="max-w-85 text-[0.875rem] leading-[1.8] text-[#62687b]">
              Your registration was received. Join the WhatsApp community to
              meet your Trybe.
            </p>
            <motion.a
              className="inline-flex items-center justify-center gap-3 rounded-[0.4375rem] border-0 bg-yellow px-6.25 py-4.75 text-[0.625rem] leading-normal font-extrabold tracking-[0.025rem] text-navy [transition:transform_0.2s,box-shadow_0.2s,background_0.2s] hover:transform-[translateY(-0.1875rem)] hover:bg-[#ffe24e] hover:shadow-[0_0.4375rem_#101c491f] active:transform-[translateY(0.0625rem)] active:shadow-none max-phone:gap-2.25 max-phone:px-3.25 max-phone:py-4.25 max-phone:text-[0.5625rem]"
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              whileHover={reduced ? undefined : { scale: 1.03, y: -2 }}
              whileTap={reduced ? undefined : { scale: 0.97 }}
            >
              JOIN THE WHATSAPP GROUP{" "}
              <ArrowUpRight size={20} aria-hidden="true" />
            </motion.a>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            name="fyf-registration"
            noValidate
            onSubmit={handleSubmit}
            initial={reduced ? false : { opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <div className="mb-6.25 flex items-center gap-3 border-b border-[#edf0f3] pb-6.25 max-tablet:gap-2.5 max-phone:mb-5.75 max-phone:pb-5.5">
              <motion.span
                className="grid h-9.75 w-9.75 place-items-center rounded-[0.625rem] bg-admin-blue-soft text-blue max-tablet:h-8.25 max-tablet:w-8.25 max-phone:h-9.25 max-phone:w-9.25"
                aria-hidden="true"
                variants={symbolPop}
                initial={reduced ? false : "hidden"}
                animate={reduced ? undefined : inView ? "visible" : "hidden"}
                transition={{ ...SPRING, delay: 0.12 }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path
                    d="m12 1 2.7 8.3L23 12l-8.3 2.7L12 23l-2.7-8.3L1 12l8.3-2.7L12 1Z"
                    fill="currentColor"
                  />
                </svg>
              </motion.span>
              <div>
                <h3 className="text-[1.25rem] font-extrabold tracking-[-0.0375rem] max-tablet:text-[1.0625rem] max-phone:text-[1.25rem]">
                  {form.title}
                </h3>
                <p className="mt-1 text-[0.6875rem] text-[#6c7281]">
                  {form.subtitle}
                </p>
              </div>
              <motion.span
                className="ml-auto rounded-sm bg-[#fff6cb] px-2.25 py-1.5 text-[0.5625rem] font-extrabold whitespace-nowrap max-tablet:hidden"
                variants={tagPop}
                initial={reduced ? false : "hidden"}
                animate={reduced ? undefined : inView ? "visible" : "hidden"}
                transition={{ ...SPRING, delay: 0.24 }}
              >
                {form.tag}
              </motion.span>
            </div>
            <p hidden>
              <label>
                Leave this empty{" "}
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  {...register("botField")}
                />
              </label>
            </p>
            <fieldset
              className="m-0 grid min-w-0 gap-5.25 border-0 p-0 max-phone:gap-5.5"
              disabled={isSubmitting}
            >
              <legend className="sr-only">{form.legend}</legend>
              <p className="m-0 mb-3 text-[0.6875rem] font-semibold text-muted">
                * indicates a required question.
              </p>
              <FieldCascade
                fields={form.fields}
                register={register}
                errors={errors}
                inView={inView}
              />
              <div className="flex items-start gap-2.25 rounded-md bg-[#f5f8fb] p-3.25 text-[#65738b]">
                <LockKeyhole
                  size={16}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0"
                />
                <p className="text-[0.625rem] leading-[1.8] text-muted max-phone:text-[0.625rem]">
                  {form.privacyNote}
                </p>
              </div>
              <div>
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 accent-blue"
                    aria-invalid={Boolean(errors.consent)}
                    aria-describedby={
                      errors.consent ? "consent-error" : undefined
                    }
                    {...register("consent")}
                  />
                  <span className="text-[0.625rem] leading-[1.8] text-[#62687b] max-phone:text-[0.625rem]">
                    {form.consentLabel}{" "}
                    <b aria-hidden="true" className="text-blue">
                      *
                    </b>
                  </span>
                </label>
                <AnimatedError
                  id="consent-error"
                  error={errors.consent?.message}
                />
              </div>
              <AnimatedError
                error={submitErrorMessage}
                className={submitError}
              />
              <AnimatePresence initial={false}>
                {showHint && (
                  <motion.p
                    key="submit-hint"
                    id="submit-hint"
                    className="m-0 flex items-center gap-1.75 rounded-md border border-[#dde2ea] bg-[#f1f4f8] px-3 py-2.25 text-[0.625rem] leading-[1.6] tracking-[0.02em] text-[#4a5368]"
                    variants={fieldEnter}
                    initial={reduced ? false : "hidden"}
                    animate="visible"
                    exit={reduced ? undefined : "hidden"}
                    transition={{ duration: 0.25, ease: EASE }}
                  >
                    <LockKeyhole
                      size={14}
                      aria-hidden="true"
                      className="flex-none"
                    />
                    Complete all required fields to enable registration.
                  </motion.p>
                )}
              </AnimatePresence>
              <motion.button
                className={`inline-flex items-center justify-between gap-5 rounded-[0.4375rem] border-0 [transition:transform_0.2s,box-shadow_0.2s,background_0.2s] mt-0.5 w-full px-5 py-4 text-[0.6875rem] leading-normal font-extrabold tracking-[0.025rem] ${submitTone}`}
                type="submit"
                disabled={submitDisabled}
                aria-describedby={showHint ? "submit-hint" : undefined}
                whileHover={
                  reduced || submitDisabled ? undefined : { scale: 1.03, y: -2 }
                }
                whileTap={
                  reduced || submitDisabled ? undefined : { scale: 0.97 }
                }
              >
                {isSubmitting ? (
                  <>
                    SUBMITTING…{" "}
                    <motion.span
                      aria-hidden="true"
                      style={{ display: "inline-flex" }}
                      animate={reduced ? undefined : { rotate: 360 }}
                      transition={{
                        duration: 0.9,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <ArrowUpRight size={20} />
                    </motion.span>
                  </>
                ) : (
                  <>
                    {form.submitLabel}{" "}
                    <ArrowUpRight size={20} aria-hidden="true" />
                  </>
                )}
              </motion.button>
              <p
                className="-mt-2.25 text-center text-[0.5625rem] leading-[1.6] text-[#697287] max-phone:text-[0.5625rem]"
                role="status"
              >
                {form.bottomText}
              </p>
            </fieldset>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
