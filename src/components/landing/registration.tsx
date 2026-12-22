"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowUpRight, Check, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import type { SiteContent } from "@/content/schema";
import { apiFetch, ApiClientError } from "@/lib/api/client";
import { EditableText } from "./editable";
import { useEdit } from "./edit-context";

type FormValues = {
  fullName: string;
  nickname: string;
  gender: string;
  whatsapp: string;
  department: string;
  faculty: string;
  currentLevel: string;
  hostelAddress: string;
  expectations: string;
  referralSource: string;
  toldFriend: string;
  consent: boolean;
};

const initialValues: FormValues = {
  fullName: "",
  nickname: "",
  gender: "",
  whatsapp: "",
  department: "",
  faculty: "",
  currentLevel: "",
  hostelAddress: "",
  expectations: "",
  referralSource: "",
  toldFriend: "",
  consent: false,
};

function validate(values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  const required: Array<[keyof FormValues, string]> = [
    ["fullName", "Enter your full name."],
    ["nickname", "Enter a nickname."],
    ["gender", "Select your gender."],
    ["whatsapp", "Enter your WhatsApp number."],
    ["department", "Enter your department."],
    ["faculty", "Enter your faculty."],
    ["currentLevel", "Select your current level."],
    ["hostelAddress", "Enter your hostel or residential address."],
    ["expectations", "Tell us what you expect."],
    ["referralSource", "Select how you heard about us."],
    ["toldFriend", "Select an option."],
  ];
  for (const [key, message] of required) {
    if (!String(values[key] ?? "").trim()) errors[key] = message;
  }
  if (values.whatsapp.trim() && !/^\+?[0-9][0-9\s-]{6,28}$/.test(values.whatsapp.trim())) {
    errors.whatsapp = "Enter a valid number with country code, e.g. +2348012345678.";
  }
  if (!values.consent) errors.consent = "Please agree before submitting.";
  return errors;
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} <span>*</span>
      </label>
      {children}
      {hint && (
        <span className="field-hint" id={`${id}-hint`}>
          {hint}
        </span>
      )}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export function Registration({ content }: { content: SiteContent }) {
  const { registration } = content;
  const { form } = registration;
  const { editMode } = useEdit();

  const [values, setValues] = useState<FormValues>(initialValues);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (editMode) return;
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await apiFetch("/api/registrations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...values, botField: honeypot }),
      });
      setSuccess(true);
    } catch (e) {
      if (e instanceof ApiClientError && e.details) {
        const { fieldErrors } = e.details as { fieldErrors?: Record<string, string> };
        if (fieldErrors) setErrors(fieldErrors);
      }
      setSubmitError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section container registration-layout" id="register">
      <div className="registration-intro">
        <span className="eyebrow blue">
          <EditableText fieldKey="registration.eyebrow" value={registration.eyebrow} />
        </span>
        <h2>
          <EditableText
            fieldKey="registration.headingLines.0"
            value={registration.headingLines[0]}
          />
          <br />
          <EditableText
            fieldKey="registration.headingLines.1"
            value={registration.headingLines[1]}
          />
          <br />
          <EditableText
            fieldKey="registration.headingLines.2"
            value={registration.headingLines[2]}
          />{" "}
          <span>
            <EditableText fieldKey="registration.headingAccent" value={registration.headingAccent} />
          </span>
        </h2>
        <p>
          <EditableText fieldKey="registration.paragraph" value={registration.paragraph} multiline />
        </p>
        <div className="steps">
          {registration.steps.map((step, i) => (
            <div key={i}>
              <span>
                <EditableText fieldKey={`registration.steps.${i}.number`} value={step.number} />
              </span>
              <p>
                <b>
                  <EditableText fieldKey={`registration.steps.${i}.title`} value={step.title} />
                </b>
                <br />
                <EditableText fieldKey={`registration.steps.${i}.text`} value={step.text} />
              </p>
            </div>
          ))}
        </div>
        <div className="privacy-aside">
          <ShieldCheck size={23} aria-hidden="true" />
          <p>
            <EditableText fieldKey="registration.privacyText" value={registration.privacyText} multiline />
          </p>
        </div>
        <div className="intro-doodle" aria-hidden="true">
          <EditableText fieldKey="registration.doodleLine1" value={registration.doodleLine1} />
          <br />
          <span>
            <EditableText fieldKey="registration.doodleLine2" value={registration.doodleLine2} />
          </span>{" "}
          <Sparkles className="lucide-stars" width={35} height={35} />
        </div>
      </div>

      <div className="form-card">
        <div className="form-heading">
          <span className="form-symbol" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="m12 1 2.7 8.3L23 12l-8.3 2.7L12 23l-2.7-8.3L1 12l8.3-2.7L12 1Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <div>
            <h3>{form.title}</h3>
            <p>{form.subtitle}</p>
          </div>
          <span className="form-tag">{form.tag}</span>
        </div>

        {success ? (
          <div className="success-card" role="status">
            <span className="success-icon">
              <Check size={36} aria-hidden="true" />
            </span>
            <h3>You’re in!</h3>
            <p>
              Your registration was received. Join the WhatsApp community to meet your Trybe.
            </p>
            <a className="button" href={registration.whatsappUrl} target="_blank" rel="noreferrer">
              JOIN THE WHATSAPP GROUP <ArrowUpRight size={20} aria-hidden="true" />
            </a>
          </div>
        ) : (
          <form name="fyf-4-registration" noValidate onSubmit={onSubmit}>
            <p hidden>
              <label>
                Leave this empty
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  name="bot-field"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </label>
            </p>
            <fieldset className="form-fields" disabled={editMode || submitting}>
              <legend className="sr-only">{form.legend}</legend>

              <Field id="full-name" label={form.labels.fullName} error={errors.fullName}>
                <input
                  id="full-name"
                  placeholder={form.placeholders.fullName}
                  autoComplete="name"
                  maxLength={150}
                  name="full-name"
                  value={values.fullName}
                  onChange={(e) => set("fullName", e.target.value)}
                  aria-invalid={!!errors.fullName}
                />
              </Field>

              <div className="field-row">
                <Field id="nickname" label={form.labels.nickname} error={errors.nickname}>
                  <input
                    id="nickname"
                    placeholder={form.placeholders.nickname}
                    maxLength={80}
                    name="nickname"
                    value={values.nickname}
                    onChange={(e) => set("nickname", e.target.value)}
                    aria-invalid={!!errors.nickname}
                  />
                </Field>
                <Field id="gender" label={form.labels.gender} error={errors.gender}>
                  <select
                    id="gender"
                    name="gender"
                    value={values.gender}
                    onChange={(e) => set("gender", e.target.value)}
                    aria-invalid={!!errors.gender}
                  >
                    <option value="" disabled>
                      {form.placeholders.gender}
                    </option>
                    {form.options.gender.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field
                id="whatsapp"
                label={form.labels.whatsapp}
                hint={form.hints.whatsapp}
                error={errors.whatsapp}
              >
                <input
                  id="whatsapp"
                  type="tel"
                  placeholder={form.placeholders.whatsapp}
                  autoComplete="tel"
                  maxLength={30}
                  name="whatsapp"
                  value={values.whatsapp}
                  onChange={(e) => set("whatsapp", e.target.value)}
                  aria-invalid={!!errors.whatsapp}
                  aria-describedby="whatsapp-hint"
                />
              </Field>

              <div className="field-row">
                <Field id="department" label={form.labels.department} error={errors.department}>
                  <input
                    id="department"
                    type="text"
                    placeholder={form.placeholders.department}
                    maxLength={200}
                    name="department"
                    value={values.department}
                    onChange={(e) => set("department", e.target.value)}
                    aria-invalid={!!errors.department}
                  />
                </Field>
                <Field id="faculty" label={form.labels.faculty} error={errors.faculty}>
                  <input
                    id="faculty"
                    type="text"
                    placeholder={form.placeholders.faculty}
                    maxLength={200}
                    name="faculty"
                    value={values.faculty}
                    onChange={(e) => set("faculty", e.target.value)}
                    aria-invalid={!!errors.faculty}
                  />
                </Field>
              </div>

              <Field id="current-level" label={form.labels.currentLevel} error={errors.currentLevel}>
                <select
                  id="current-level"
                  name="current-level"
                  value={values.currentLevel}
                  onChange={(e) => set("currentLevel", e.target.value)}
                  aria-invalid={!!errors.currentLevel}
                >
                  <option value="" disabled>
                    {form.placeholders.currentLevel}
                  </option>
                  {form.options.currentLevel.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </Field>

              <Field
                id="hostel-address"
                label={form.labels.hostelAddress}
                hint={form.hints.hostelAddress}
                error={errors.hostelAddress}
              >
                <input
                  id="hostel-address"
                  type="text"
                  placeholder={form.placeholders.hostelAddress}
                  maxLength={500}
                  name="hostel-address"
                  value={values.hostelAddress}
                  onChange={(e) => set("hostelAddress", e.target.value)}
                  aria-invalid={!!errors.hostelAddress}
                  aria-describedby="hostel-address-hint"
                />
              </Field>

              <Field id="expectations" label={form.labels.expectations} error={errors.expectations}>
                <textarea
                  id="expectations"
                  name="expectations"
                  rows={3}
                  maxLength={2000}
                  placeholder={form.placeholders.expectations}
                  value={values.expectations}
                  onChange={(e) => set("expectations", e.target.value)}
                  aria-invalid={!!errors.expectations}
                />
              </Field>

              <Field id="referral-source" label={form.labels.referralSource} error={errors.referralSource}>
                <select
                  id="referral-source"
                  name="referral-source"
                  value={values.referralSource}
                  onChange={(e) => set("referralSource", e.target.value)}
                  aria-invalid={!!errors.referralSource}
                >
                  <option value="" disabled>
                    {form.placeholders.referralSource}
                  </option>
                  {form.options.referralSource.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </Field>

              <fieldset className="radio-field" aria-invalid={!!errors.toldFriend}>
                <legend>
                  {form.labels.toldFriend} <span>*</span>
                </legend>
                <div className="radio-options">
                  {form.options.toldFriend.map((o) => (
                    <label key={o}>
                      <input
                        type="radio"
                        name="told-friend"
                        value={o}
                        checked={values.toldFriend === o}
                        onChange={() => set("toldFriend", o)}
                      />{" "}
                      {o}
                    </label>
                  ))}
                </div>
                {errors.toldFriend && <span className="field-error">{errors.toldFriend}</span>}
              </fieldset>

              <div className="privacy-note">
                <LockKeyhole size={16} aria-hidden="true" />
                <p>{form.privacyNote}</p>
              </div>

              <div>
                <label className="consent">
                  <input
                    type="checkbox"
                    name="consent"
                    checked={values.consent}
                    onChange={(e) => set("consent", e.target.checked)}
                    aria-invalid={!!errors.consent}
                  />
                  <span>
                    {form.consentLabel} <b>*</b>
                  </span>
                </label>
                {errors.consent && <span className="field-error">{errors.consent}</span>}
              </div>

              {submitError && (
                <p className="submit-error" role="alert">
                  {submitError}
                </p>
              )}

              <button className="button submit-button" type="submit">
                {submitting ? "SUBMITTING…" : form.submitLabel}{" "}
                <ArrowUpRight size={20} aria-hidden="true" />
              </button>
              <p className="form-bottom" role="status">
                {form.bottomText}
              </p>
            </fieldset>
          </form>
        )}
      </div>
    </section>
  );
}
