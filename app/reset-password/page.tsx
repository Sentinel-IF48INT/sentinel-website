"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import {
  validatePasswordResetInput,
  validateRegistrationField,
  type RegistrationInput,
} from "@/lib/form-validators";

function getInputClasses(hasError: boolean, isValid: boolean): string {
  const base =
    "w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-4";
  if (hasError) {
    return `${base} border-rose-400 bg-rose-50/40 focus:bg-white focus:border-rose-500 focus:ring-rose-500/15`;
  }
  if (isValid) {
    return `${base} border-emerald-400 bg-emerald-50/25 focus:bg-white focus:border-emerald-600 focus:ring-emerald-500/15`;
  }
  return `${base} border-slate-200 bg-slate-50/50 focus:bg-white focus:border-teal-600 focus:ring-teal-500/15`;
}

function buildValidatorInput(
  password: string,
  confirmPassword: string,
): RegistrationInput {
  return {
    fullName: "Sentinel User",
    username: "sentinel_user",
    email: "user@example.com",
    password,
    confirmPassword,
  };
}

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touched, setTouched] = useState<{
    password?: boolean;
    confirmPassword?: boolean;
  }>({});
  const [errors, setErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setTouched((prev) => ({ ...prev, password: true }));
    const dummy = buildValidatorInput(value, confirmPassword);
    const nextErrors: { password?: string; confirmPassword?: string } = {
      ...errors,
      password: validateRegistrationField("password", dummy),
    };
    if (touched.confirmPassword || confirmPassword.length > 0) {
      setTouched((prev) => ({
        ...prev,
        password: true,
        confirmPassword: true,
      }));
      nextErrors.confirmPassword = validateRegistrationField(
        "confirmPassword",
        dummy,
      );
    }
    setErrors(nextErrors);
  };

  const handleConfirmChange = (value: string) => {
    setConfirmPassword(value);
    setTouched((prev) => ({ ...prev, confirmPassword: true }));
    const dummy = buildValidatorInput(password, value);
    setErrors((prev) => ({
      ...prev,
      confirmPassword: validateRegistrationField("confirmPassword", dummy),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setTouched({ password: true, confirmPassword: true });

    const validation = validatePasswordResetInput(password, confirmPassword);
    setErrors(validation.errors);
    if (!validation.valid) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setServerError(
          data.error ?? "Unable to reset password. Please request a new link.",
        );
        return;
      }
      setSuccessMessage(
        data.message ??
          "Your password has been updated. You can now log in with your new password.",
      );
    } catch {
      setServerError("Network error. Please check your connection.");
    } finally {
      setSubmitting(false);
    }
  };

  const passwordValid =
    Boolean(touched.password) && !errors.password && password.length > 0;
  const confirmValid =
    Boolean(touched.confirmPassword) &&
    !errors.confirmPassword &&
    confirmPassword.length > 0;

  return (
    <div className="min-h-screen sentinel-mesh-bg flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md rounded-3xl bg-white/90 backdrop-blur-2xl border border-white/80 shadow-[0_24px_64px_-12px_rgba(2,27,67,0.22)] ring-1 ring-slate-900/5 p-6 sm:p-8 space-y-6">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 text-center">
          Set a New Password
        </h1>

        {!token ? (
          <div className="space-y-4">
            <div
              role="alert"
              className="flex items-start gap-2.5 text-xs font-medium bg-amber-50 text-amber-950 border border-amber-200 px-3.5 py-3 rounded-xl"
            >
              <AlertCircle className="size-4 mt-0.5 text-amber-600 shrink-0" />
              <span>
                This password reset link is missing a token. Please request a
                new reset link from the Log In dialog.
              </span>
            </div>
            <Link
              href="/?auth=signin"
              className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold py-2.5 px-4 shadow-sm transition inline-flex items-center justify-center"
            >
              Back
            </Link>
          </div>
        ) : successMessage ? (
          <div className="space-y-4">
            <div
              id="reset-success"
              role="status"
              className="flex items-start gap-2.5 text-xs font-medium bg-emerald-50 text-emerald-950 border border-emerald-200 px-3.5 py-3 rounded-xl"
            >
              <CheckCircle2 className="size-4 mt-0.5 text-emerald-700 shrink-0" />
              <span>{successMessage}</span>
            </div>
            <Link
              id="reset-back-to-login"
              href="/?auth=signin"
              className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold py-2.5 px-4 shadow-sm transition inline-flex items-center justify-center"
            >
              Go to Log In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {serverError && (
              <div
                id="reset-server-error"
                role="alert"
                className="flex items-start gap-2.5 text-xs font-medium bg-rose-50 text-rose-900 border border-rose-200 px-3.5 py-3 rounded-xl"
              >
                <AlertCircle className="size-4 mt-0.5 text-rose-600 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="reset-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  New Password
                </label>
                {passwordValid && (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-emerald-700">
                    <Check className="size-3" /> Strong
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  id="reset-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, password: true }))
                  }
                  placeholder="Enter new password"
                  aria-invalid={Boolean(touched.password && errors.password)}
                  className={getInputClasses(
                    Boolean(touched.password && errors.password),
                    passwordValid,
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {touched.password && errors.password && (
                <p
                  role="alert"
                  className="mt-1 flex items-start gap-1.5 text-xs font-medium text-rose-600"
                >
                  <AlertCircle className="size-3.5 mt-0.5 shrink-0" />
                  <span>{errors.password}</span>
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="reset-confirm-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Confirm New Password
                </label>
                {confirmValid && (
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-emerald-700">
                    <Check className="size-3" /> Matches
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  id="reset-confirm-password"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => handleConfirmChange(e.target.value)}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, confirmPassword: true }))
                  }
                  placeholder="Re-enter new password"
                  aria-invalid={Boolean(
                    touched.confirmPassword && errors.confirmPassword,
                  )}
                  className={getInputClasses(
                    Boolean(touched.confirmPassword && errors.confirmPassword),
                    confirmValid,
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={
                    showConfirm
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                >
                  {showConfirm ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {touched.confirmPassword && errors.confirmPassword && (
                <p
                  role="alert"
                  className="mt-1 flex items-start gap-1.5 text-xs font-medium text-rose-600"
                >
                  <AlertCircle className="size-3.5 mt-0.5 shrink-0" />
                  <span>{errors.confirmPassword}</span>
                </p>
              )}
            </div>

            <button
              id="reset-submit-btn"
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold py-2.5 px-4 shadow-sm transition-all inline-flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="size-4 animate-spin" />}
              {submitting ? "Updating password…" : "Reset Password"}
            </button>

            <Link
              href="/?auth=signin"
              className="w-full rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2.5 px-4 transition inline-flex items-center justify-center"
            >
              Back
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen sentinel-mesh-bg flex items-center justify-center p-4 font-sans text-sm text-slate-600">
          Loading password reset…
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
