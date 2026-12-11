"use client";

// Shared building blocks for the signed-out pages (login, forgot password, sign-up)
// so they all look and behave the same.
import React, { useId, useState } from "react";
import { Eye, EyeOff, AlertCircle, type LucideIcon } from "lucide-react";

export const fieldClass = (hasError: boolean, withIcon = true, extra = "") =>
  [
    "block w-full h-12 rounded-lg border bg-white text-[15px] text-kayhan-ink placeholder:text-gray-400",
    "transition focus:outline-none focus:ring-2 focus:ring-kayhan-red/25",
    "disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500",
    withIcon ? "pl-11" : "pl-4",
    hasError ? "border-red-500 focus:border-red-500" : "border-kayhan-line focus:border-kayhan-red",
    extra,
  ].join(" ");

type FieldProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  icon?: LucideIcon;
  error?: string;
  hint?: string;
  labelAside?: React.ReactNode; // e.g. "Forgot password?" link
  requiredMark?: boolean;
};

export function TextField({ label, icon: Icon, error, hint, labelAside, requiredMark, className, ...input }: FieldProps) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-kayhan-ink">
          {label}
          {requiredMark && <span className="ml-0.5 text-kayhan-red" aria-hidden>*</span>}
        </label>
        {labelAside}
      </div>
      <div className="relative">
        {Icon && (
          <Icon aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        )}
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={fieldClass(!!error, !!Icon, "pr-4")}
          {...input}
        />
      </div>
      <FieldMessage id={id} error={error} hint={hint} />
    </div>
  );
}

export function PasswordField({ label, icon: Icon, error, hint, labelAside, requiredMark, className, ...input }: FieldProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-medium text-kayhan-ink">
          {label}
          {requiredMark && <span className="ml-0.5 text-kayhan-red" aria-hidden>*</span>}
        </label>
        {labelAside}
      </div>
      <div className="relative">
        {Icon && (
          <Icon aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        )}
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={fieldClass(!!error, !!Icon, "pr-12")}
          {...input}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-kayhan-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-kayhan-red/40"
        >
          {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>
      <FieldMessage id={id} error={error} hint={hint} />
    </div>
  );
}

export function FieldMessage({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (error) return <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">{error}</p>;
  if (hint) return <p id={`${id}-hint`} className="mt-1.5 text-xs text-gray-500">{hint}</p>;
  return null;
}

export function PrimaryButton({
  loading,
  loadingText,
  children,
  className = "",
  ...button
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; loadingText?: string }) {
  return (
    <button
      disabled={loading || button.disabled}
      className={`flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-kayhan-red px-6 font-semibold text-white shadow-sm transition hover:bg-kayhan-red-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-kayhan-red focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 ${className}`}
      {...button}
    >
      {loading ? (
        <>
          <span aria-hidden className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          {loadingText ?? children}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function FormAlert({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>{message}</span>
    </div>
  );
}

export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-semibold uppercase tracking-[0.2em] text-kayhan-red ${className}`}>{children}</p>
  );
}

/** Pulls a readable message out of the API's error shape ({ message, errors: [{ path, msg }] }). */
export const apiErrorMessage = (error: any, fallback: string) => {
  const first = Array.isArray(error?.errors) ? error.errors.find((e: any) => e?.msg)?.msg : null;
  const msg = error?.message && error.message !== "An error occurred" ? error.message : null;
  return first || msg || fallback;
};
