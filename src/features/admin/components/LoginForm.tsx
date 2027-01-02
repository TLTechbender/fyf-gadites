"use client";

import { useState, type ReactNode } from "react";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import { useLoginForm } from "../hooks/useLoginForm";

const adminBodyFont = 'font-["DM_Sans",sans-serif]';
const adminHeadingFont = 'font-["Barlow_Condensed",sans-serif]';

function FieldError({ id, error }: { id: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={id} className="m-0 text-[0.8125rem] text-admin-danger" role="alert">
      {error}
    </p>
  );
}

function Field({
  label,
  children,
  error,
}: {
  label: string;
  children: ReactNode;
  error?: string;
}) {
  return (
    <label className="grid gap-1.25 text-[0.78125rem] font-semibold text-admin-ink">
      <span>{label}</span>
      {children}
      <FieldError id={`login-${label.toLowerCase()}-error`} error={error} />
    </label>
  );
}

export function LoginForm() {
  const { register, handleSubmit, errors, isValid, isSubmitting, submitError } =
    useLoginForm();
  const [showPassword, setShowPassword] = useState(false);
  const submitDisabled = isSubmitting || !isValid;

  const emailAria = {
    ...register("email"),
    "aria-required": true,
    "aria-invalid": Boolean(errors.email),
    "aria-describedby": errors.email ? "login-email-error" : undefined,
  };
  const passwordAria = {
    ...register("password"),
    "aria-required": true,
    "aria-invalid": Boolean(errors.password),
    "aria-describedby": errors.password ? "login-password-error" : undefined,
  };

  return (
    <div
      className={`grid min-h-svh grid-cols-1 grid-rows-[auto_1fr] bg-admin-bg text-[0.875rem] leading-normal text-admin-ink ${adminBodyFont} tablet:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] tablet:grid-rows-none laptop:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]`}
    >
      <aside className="relative flex flex-col justify-center gap-2 overflow-hidden p-6 text-white bg-[radial-gradient(43.75rem_25rem_at_85%_10%,rgba(255,217,40,0.25),transparent_60%),linear-gradient(150deg,#101c49_0%,#173777_55%,#1598e8_130%)] tablet:gap-4.5 tablet:p-8 laptop:p-14">
        <span className="inline-flex items-center gap-2 text-[0.8125rem] font-extrabold tracking-[0.04em] text-yellow uppercase">
          <Sparkles size={20} aria-hidden="true" /> FYF Admin
        </span>
        <h1
          className={`m-0 ${adminHeadingFont} text-[1.625rem] leading-[0.95] font-black uppercase tracking-[0.01em] tablet:text-[clamp(2.75rem,5.4vw,4.75rem)]`}
        >
          Your site,
          <br />
          your words.
        </h1>
        <p className="hidden max-w-[34ch] text-[0.9375rem] text-[rgba(255,255,255,0.78)] tablet:block">
          Edit the page, read the registrations, publish when you’re ready.
        </p>
        <span
          className="absolute hidden top-[22%] right-[18%] h-3.5 w-3.5 rounded-full bg-yellow opacity-90 shadow-[0_0_2.5rem_0.75rem_rgba(255,217,40,0.35)] tablet:block"
          aria-hidden="true"
        />
        <span
          className="absolute hidden right-[32%] bottom-[18%] h-2.25 w-2.25 rounded-full bg-white opacity-55 tablet:block"
          aria-hidden="true"
        />
      </aside>
      <main className="grid place-items-center p-6 tablet:p-8">
        <form
          className="grid w-full max-w-100 gap-3.5 rounded-[1.125rem] border border-admin-border bg-white p-6 shadow-[0_1.25rem_3.75rem_rgba(16,28,73,0.08)] tablet:p-8"
          noValidate
          onSubmit={handleSubmit}
        >
          <h2 className="m-0 text-[1.375rem] tracking-[-0.01em]">
            Welcome back
          </h2>
          <p className="m-0 text-muted">Sign in to manage the site.</p>
          <Field label="Email" error={errors.email?.message}>
            <input
              className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 text-[0.8125rem] font-normal text-admin-ink [transition:border-color_0.15s_ease,box-shadow_0.15s_ease] focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none [&[aria-invalid=true]]:border-admin-danger"
              type="email"
              autoComplete="email"
              {...emailAria}
            />
          </Field>
          <Field label="Password" error={errors.password?.message}>
            <span className="relative block">
              <input
                className="w-full rounded-lg border border-admin-border bg-white px-2.75 py-2 pr-10 text-[0.8125rem] font-normal text-admin-ink [transition:border-color_0.15s_ease,box-shadow_0.15s_ease] focus:border-admin-blue focus:shadow-[0_0_0_0.1875rem_#1598e812] focus:outline-none [&[aria-invalid=true]]:border-admin-danger"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                {...passwordAria}
              />
              <button
                type="button"
                className="absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted hover:text-admin-ink focus-visible:outline-admin-blue"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOff size={16} aria-hidden="true" />
                ) : (
                  <Eye size={16} aria-hidden="true" />
                )}
              </button>
            </span>
          </Field>
          {submitError && (
            <p
              className="m-0 rounded-lg border border-[#eec6cc] bg-admin-danger-soft px-2.75 py-2.25 text-[0.8125rem] leading-normal text-[#a12232]"
              role="alert"
            >
              {submitError}
            </p>
          )}

          <button
            className="inline-flex w-full items-center justify-center gap-1.75 rounded-[0.5625rem] border border-transparent bg-navy px-3.75 py-2.25 text-[0.8125rem] font-bold text-white [transition:background_0.15s_ease,border-color_0.15s_ease,opacity_0.15s_ease] enabled:hover:bg-[#1a2b66] disabled:cursor-not-allowed disabled:opacity-50"
            type="submit"
            disabled={submitDisabled}
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </main>
    </div>
  );
}
