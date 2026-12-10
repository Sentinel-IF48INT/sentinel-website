"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/i18n/language-provider";
import {
  validateRegistrationField,
  validateRegistrationInput,
  type RegistrationField,
  type RegistrationFieldErrors,
  type RegistrationInput,
} from "@/lib/form-validators";

export interface SessionUser {
  userId: number;
  email: string;
  username: string;
  fullName: string;
  role: "TRAVELER" | "ADMINISTRATOR";
}

interface LoginModalProps {
  open: boolean;
  initialMode?: AuthModalMode;
  onClose: () => void;
  onSuccess: (user: SessionUser, dataSource: string) => void;
}

type AuthModalMode = "signin" | "register" | "forgot";

interface RegisteredAccountSummary {
  fullName: string;
  username: string;
  email: string;
  user?: SessionUser;
  dataSource?: string;
}

const DEMO_ACCOUNTS = [
  {
    label: "Traveler",
    email: "raka.pratama@email.com",
  },
  {
    label: "Administrator",
    email: "dimas.handoko@email.com",
  },
] as const;

const DEMO_PASSWORD = "Sentinel@2026";

const INITIAL_REGISTRATION: RegistrationInput = {
  fullName: "",
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const TEXT_REGISTER_FIELDS: ReadonlyArray<{
  field: "fullName" | "username" | "email";
  id: string;
  label: string;
  labelId: string;
  type: "text" | "email";
  placeholder: string;
  placeholderId: string;
  autoComplete: string;
  hint?: string;
  hintId?: string;
}> = [
  {
    field: "fullName",
    id: "register-full-name",
    label: "Full Name",
    labelId: "Nama Lengkap",
    type: "text",
    placeholder: "Enter full name",
    placeholderId: "Masukkan nama lengkap",
    autoComplete: "name",
  },
  {
    field: "username",
    id: "register-username",
    label: "Username",
    labelId: "Nama Pengguna",
    type: "text",
    placeholder: "Create username",
    placeholderId: "Buat nama pengguna",
    autoComplete: "username",
    hint: "3-20 characters: letters, digits, and underscores only.",
    hintId: "3-20 karakter: hanya huruf, angka, dan garis bawah.",
  },
  {
    field: "email",
    id: "register-email",
    label: "Email Address",
    labelId: "Alamat Email",
    type: "email",
    placeholder: "Enter email address",
    placeholderId: "Masukkan alamat email",
    autoComplete: "email",
  },
];

function translateAuthErrorId(msg: string): string {
  const exact: Record<string, string> = {
    "Email and password are required.": "Email dan kata sandi wajib diisi.",
    "Invalid email or password.": "Email atau kata sandi salah.",
    "Login failed. Please try again.": "Masuk gagal. Silakan coba lagi.",
    "Network error. Please check your connection.":
      "Kesalahan jaringan. Periksa koneksi Anda.",
    "Please enter your email address.": "Silakan masukkan alamat email Anda.",
    "Unable to process your request.": "Tidak dapat memproses permintaan Anda.",
    "Full name is required.": "Nama lengkap wajib diisi.",
    "Full name must be 2–60 characters (letters, spaces, ', ., -).":
      "Nama lengkap harus 2–60 karakter (huruf, spasi, ', ., -).",
    "Username is required.": "Nama pengguna wajib diisi.",
    "Username must be 3–20 characters using letters, digits, or underscores.":
      "Nama pengguna harus 3–20 karakter berupa huruf, angka, atau garis bawah.",
    "Email address is required.": "Alamat email wajib diisi.",
    "Please enter a valid email address (name@domain.com).":
      "Masukkan alamat email yang valid (nama@domain.com).",
    "Password is required.": "Kata sandi wajib diisi.",
    "Password cannot contain whitespace.":
      "Kata sandi tidak boleh mengandung spasi.",
    "Please confirm your password.": "Silakan konfirmasi kata sandi Anda.",
    "Passwords do not match.": "Kata sandi tidak cocok.",
  };

  if (exact[msg]) return exact[msg];

  if (msg.startsWith("Password missing: ")) {
    const rest = msg
      .slice("Password missing: ".length)
      .replace("8+ chars", "8+ karakter")
      .replace("uppercase", "huruf besar")
      .replace("lowercase", "huruf kecil")
      .replace("number", "angka")
      .replace("symbol", "simbol");
    return `Kata sandi kurang: ${rest}`;
  }

  return msg;
}

function getFieldInputClasses(hasError: boolean, isValid: boolean, withRightPad = false): string {
  const base =
    "w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:ring-4";
  const rightPad = withRightPad ? "pr-10" : "";

  if (hasError) {
    return `${base} ${rightPad} border-rose-400 bg-rose-50/40 focus:bg-white focus:border-rose-500 focus:ring-rose-500/15`;
  }
  if (isValid) {
    return `${base} ${rightPad} border-emerald-400 bg-emerald-50/25 focus:bg-white focus:border-emerald-600 focus:ring-emerald-500/15`;
  }
  return `${base} ${rightPad} border-slate-200 bg-slate-50/50 focus:bg-white focus:border-teal-600 focus:ring-teal-500/15`;
}

/**
 * UC-5 Login & Defensive Registration — HCI layer.
 * Preserves Sign In via POST /api/auth/login while adding client-side RegExp
 * registration validation and real-time IMK error feedback.
 */
export default function LoginModal({
  open,
  initialMode = "signin",
  onClose,
  onSuccess,
}: LoginModalProps) {
  const { lang, t } = useLanguage();
  const isId = lang === "id";
  const [mode, setMode] = useState<AuthModalMode>(initialMode);

  // Sign In state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoAccountsOpen, setDemoAccountsOpen] = useState(false);

  // Register state
  const [regInput, setRegInput] =
    useState<RegistrationInput>(INITIAL_REGISTRATION);
  const [regTouched, setRegTouched] = useState<
    Partial<Record<RegistrationField, boolean>>
  >({});
  const [regErrors, setRegErrors] = useState<RegistrationFieldErrors>({});
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [registeredAccount, setRegisteredAccount] =
    useState<RegisteredAccountSummary | null>(null);

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotMessage, setForgotMessage] = useState<string | null>(null);
  const [demoResetUrl, setDemoResetUrl] = useState<string | null>(null);

  const emailRef = useRef<HTMLInputElement>(null);
  const fullNameRef = useRef<HTMLInputElement>(null);
  const forgotEmailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    queueMicrotask(() => {
      setMode(initialMode);
      setError(null);
      if (initialMode === "signin") {
        setRegisteredAccount(null);
      }
    });
  }, [open, initialMode]);

  useEffect(() => {
    if (!open) return;
    if (mode === "signin") {
      emailRef.current?.focus();
    } else if (mode === "forgot") {
      forgotEmailRef.current?.focus();
    } else if (!registeredAccount) {
      fullNameRef.current?.focus();
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, mode, registeredAccount, onClose]);

  if (!open) return null;

  const switchMode = (nextMode: AuthModalMode) => {
    setMode(nextMode);
    setError(null);
    setForgotError(null);
    if (nextMode === "signin") {
      setRegisteredAccount(null);
    }
    if (nextMode === "forgot") {
      setForgotMessage(null);
      setDemoResetUrl(null);
      if (email.trim() && !forgotEmail) {
        setForgotEmail(email.trim());
      }
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotMessage(null);
    setDemoResetUrl(null);

    const trimmed = forgotEmail.trim();
    if (!trimmed) {
      setForgotError("Please enter your email address.");
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setForgotError(data.error ?? "Unable to process your request.");
        return;
      }
      setForgotMessage(
        data.message ??
          "If an account with that email exists, we've sent a password reset link.",
      );
      if (typeof data.demoResetUrl === "string") {
        setDemoResetUrl(data.demoResetUrl);
      }
    } catch {
      setForgotError("Network error. Please check your connection.");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Client-side validation (mirrors server rules for fast feedback)
    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error ?? "Login failed. Please try again.");
        return;
      }

      onSuccess(data.user as SessionUser, data.dataSource as string);
      setEmail("");
      setPassword("");
      setShowPassword(false);
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    setError(null);
  };

  const getVisibleRegisterError = (
    field: RegistrationField,
    input: RegistrationInput,
  ): string | undefined => {
    if (field === "email") {
      return input.email.trim().length > 0
        ? validateRegistrationField("email", input)
        : undefined;
    }
    if (field === "confirmPassword") {
      return input.confirmPassword.length > 0 &&
        input.confirmPassword !== input.password
        ? "Passwords do not match."
        : undefined;
    }
    return undefined;
  };

  const updateRegField = (field: RegistrationField, value: string) => {
    const nextInput: RegistrationInput = {
      ...regInput,
      [field]: value,
    };
    const nextTouched: Partial<Record<RegistrationField, boolean>> = {
      ...regTouched,
      [field]: true,
    };

    const nextErrors: RegistrationFieldErrors = {
      ...regErrors,
      [field]: getVisibleRegisterError(field, nextInput),
    };

    // Keep Confirm Password mismatch feedback synchronized whenever Password changes.
    if (
      field === "password" &&
      (nextTouched.confirmPassword || nextInput.confirmPassword.length > 0)
    ) {
      nextTouched.confirmPassword = true;
      nextErrors.confirmPassword = getVisibleRegisterError(
        "confirmPassword",
        nextInput,
      );
    }

    setRegInput(nextInput);
    setRegTouched(nextTouched);
    setRegErrors(nextErrors);
    setRegisteredAccount(null);
  };

  const blurRegField = (field: RegistrationField) => {
    setRegTouched((prev) => ({ ...prev, [field]: true }));
    setRegErrors((prev) => ({
      ...prev,
      [field]: getVisibleRegisterError(field, regInput),
    }));
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validation = validateRegistrationInput(regInput);
    setRegTouched({
      fullName: true,
      username: true,
      email: true,
      password: true,
      confirmPassword: true,
    });
    setRegErrors(validation.errors);

    if (!validation.valid) {
      const firstInvalidField = (
        ["fullName", "username", "email", "password", "confirmPassword"] as const
      ).find((key) => Boolean(validation.errors[key]));

      const fieldIdMap: Record<RegistrationField, string> = {
        fullName: "register-full-name",
        username: "register-username",
        email: "register-email",
        password: "register-password",
        confirmPassword: "register-confirm-password",
      };

      if (firstInvalidField) {
        document.getElementById(fieldIdMap[firstInvalidField])?.focus();
      }
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: validation.sanitized.fullName,
          username: validation.sanitized.username,
          email: validation.sanitized.email,
          password: regInput.password,
          confirmPassword: regInput.confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setRegErrors((prev) => ({
          ...prev,
          email: data.error ?? "Registration failed.",
        }));
        return;
      }

      setRegisteredAccount({
        ...validation.sanitized,
        user: data.user as SessionUser,
        dataSource: (data.dataSource as string) ?? "demo-seed",
      });
    } catch {
      setRegErrors((prev) => ({
        ...prev,
        email: "Network error. Please check your connection.",
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleActivateRegisteredSession = () => {
    if (!registeredAccount) return;

    onSuccess(
      registeredAccount.user ?? {
        userId: Date.now(),
        email: registeredAccount.email,
        username: registeredAccount.username,
        fullName: registeredAccount.fullName,
        role: "TRAVELER",
      },
      registeredAccount.dataSource ?? "demo-seed",
    );
    setRegInput(INITIAL_REGISTRATION);
    setRegTouched({});
    setRegErrors({});
    setShowRegPassword(false);
    setShowRegConfirmPassword(false);
    setRegisteredAccount(null);
    setMode("signin");
  };

  const handleResetRegistrationForm = () => {
    setRegInput(INITIAL_REGISTRATION);
    setRegTouched({});
    setRegErrors({});
    setShowRegPassword(false);
    setShowRegConfirmPassword(false);
    setRegisteredAccount(null);
  };

  const renderFieldFeedback = (
    field: RegistrationField,
    errorId: string,
    hint?: string,
  ) => {
    const fieldError = regTouched[field] ? regErrors[field] : undefined;
    if (fieldError) {
      return (
        <p
          id={errorId}
          role="alert"
          className="mt-1 flex items-start gap-1.5 text-xs font-medium text-rose-600"
        >
          <AlertCircle className="size-3.5 mt-0.5 shrink-0" />
          <span>{isId ? translateAuthErrorId(fieldError) : fieldError}</span>
        </p>
      );
    }
    if (hint) {
      return <p className="mt-1 text-[11px] text-slate-400">{hint}</p>;
    }
    return null;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#021B43]/35 backdrop-blur-md transition-opacity p-4 animate-in fade-in duration-150 font-sans"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
        className="relative w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-white/90 backdrop-blur-2xl border border-white/80 shadow-[0_24px_64px_-12px_rgba(2,27,67,0.28)] ring-1 ring-slate-900/5 p-6 sm:p-8 animate-in zoom-in-95 duration-150"
      >
        {/* Close Button */}
        <button
          id="login-close-btn"
          type="button"
          onClick={onClose}
          aria-label="Close authentication dialog"
          className="absolute right-5 top-5 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
        >
          <X className="size-4" />
        </button>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100/85 p-1 mb-5 mr-8 ring-1 ring-slate-200/60"
        >
          <button
            id="auth-tab-signin"
            type="button"
            role="tab"
            aria-selected={mode === "signin"}
            onClick={() => switchMode("signin")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              mode === "signin"
                ? "bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/80"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {t.auth.logIn}
          </button>
          <button
            id="auth-tab-register"
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            onClick={() => switchMode("register")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              mode === "register"
                ? "bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/80"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {t.auth.register}
          </button>
        </div>

        {/* Modern Header */}
        <div className="text-center mb-6">
          <h2
            id="login-title"
            className="text-xl font-bold tracking-tight text-slate-900"
          >
            {mode === "signin"
              ? t.auth.logIn
              : mode === "forgot"
                ? t.auth.forgotTitle
                : t.auth.submitRegister}
          </h2>
          {mode === "forgot" && (
            <p className="text-sm text-slate-500 mt-1">
              {t.auth.forgotSubtitle}
            </p>
          )}
        </div>

        {mode === "signin" ? (
          /* Sign In Form */
          <form onSubmit={handleSignInSubmit} className="space-y-4" noValidate>
            {error && (
              <div
                id="login-error"
                role="alert"
                className="flex items-start gap-2.5 text-xs font-medium bg-rose-50 text-rose-900 border border-rose-200 px-3.5 py-3 rounded-xl"
              >
                <AlertCircle className="size-4 mt-0.5 text-rose-600 shrink-0" />
                <span>{isId ? translateAuthErrorId(error) : error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                {t.auth.emailLabel}
              </label>
              <input
                ref={emailRef}
                id="login-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isId ? "Masukkan alamat email" : "Enter email address"}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-4 focus:ring-teal-500/15"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  {t.auth.passwordLabel}
                </label>
                <button
                  id="login-forgot-password-btn"
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800 hover:underline transition-colors"
                >
                  {t.auth.forgotPasswordLink}
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isId ? "Masukkan kata sandi" : "Enter password"}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-4 focus:ring-teal-500/15"
                />
                <button
                  id="login-toggle-password"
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
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold py-2.5 px-4 shadow-sm transition-all inline-flex items-center justify-center gap-2 mt-1"
            >
              {loading && <Loader2 className="size-4 animate-spin" />}
              {loading ? t.auth.submitting : t.auth.logIn}
            </button>

            {/* Collapsible Demo Accounts */}
            <div className="pt-4 mt-4 border-t border-slate-100">
              <button
                id="login-demo-toggle"
                type="button"
                aria-expanded={demoAccountsOpen}
                aria-controls="login-demo-panel"
                onClick={() => setDemoAccountsOpen((v) => !v)}
                className="w-full flex items-center justify-center gap-1 text-xs font-medium text-teal-700/75 hover:text-teal-800 py-1 transition-colors"
              >
                <span>{isId ? "akun demo" : "demo accounts"}</span>
                <ChevronDown
                  className={`size-4 transition-transform duration-150 ${
                    demoAccountsOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {demoAccountsOpen && (
                <div id="login-demo-panel" className="mt-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {DEMO_ACCOUNTS.map((acc) => (
                      <button
                        key={acc.email}
                        id={`login-demo-${acc.label.toLowerCase()}`}
                        type="button"
                        onClick={() => fillDemo(acc.email)}
                        className="text-left rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-teal-50/50 hover:border-teal-300 p-3 transition group"
                      >
                        <span className="block text-xs font-semibold text-slate-900 group-hover:text-teal-900 mb-1">
                          {isId && acc.label === "Traveler"
                            ? "Pelancong"
                            : acc.label}
                        </span>
                        <span className="block text-[11px] text-slate-500 group-hover:text-slate-700 truncate">
                          {acc.email}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </form>
        ) : mode === "forgot" ? (
          /* Forgot Password Form */
          <form onSubmit={handleForgotSubmit} className="space-y-4" noValidate>
            {forgotError && (
              <div
                id="forgot-error"
                role="alert"
                className="flex items-start gap-2.5 text-xs font-medium bg-rose-50 text-rose-900 border border-rose-200 px-3.5 py-3 rounded-xl"
              >
                <AlertCircle className="size-4 mt-0.5 text-rose-600 shrink-0" />
                <span>{isId ? translateAuthErrorId(forgotError) : forgotError}</span>
              </div>
            )}

            {forgotMessage && (
              <div
                id="forgot-confirmation"
                role="status"
                className="space-y-2.5 text-xs bg-emerald-50/80 text-emerald-950 border border-emerald-200 px-3.5 py-3 rounded-xl"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="size-4 mt-0.5 text-emerald-700 shrink-0" />
                  <p className="font-medium leading-relaxed">{forgotMessage}</p>
                </div>
                {demoResetUrl && (
                  <div
                    id="forgot-demo-preview"
                    className="rounded-lg bg-white/90 border border-emerald-200/90 p-2.5 space-y-1"
                  >
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-700">
                      [DEMO] Reset link preview (no SMTP configured)
                    </p>
                    <Link
                      href={demoResetUrl}
                      onClick={onClose}
                      className="block font-mono text-[11px] text-teal-700 hover:text-teal-900 underline break-all"
                    >
                      {demoResetUrl}
                    </Link>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="forgot-email"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                {t.auth.emailLabel}
              </label>
              <div className="relative">
                <Mail className="size-4 text-slate-400 pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  ref={forgotEmailRef}
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="name@email.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:bg-white focus:border-teal-600 focus:ring-4 focus:ring-teal-500/15"
                />
              </div>
            </div>

            <button
              id="forgot-submit-btn"
              type="submit"
              disabled={forgotLoading}
              className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold py-2.5 px-4 shadow-sm transition-all inline-flex items-center justify-center gap-2"
            >
              {forgotLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Mail className="size-4" />
              )}
              {forgotLoading ? t.auth.submitting : t.auth.submitForgot}
            </button>

            <button
              id="forgot-back-to-login-btn"
              type="button"
              onClick={() => switchMode("signin")}
              className="w-full rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold py-2.5 px-4 transition inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="size-3.5" />
              {t.auth.backToSignIn}
            </button>
          </form>
        ) : registeredAccount ? (
          /* Registration Confirmation State */
          <div
            id="register-confirmation"
            role="status"
            className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4"
          >
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700 shrink-0">
                <CheckCircle2 className="size-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-emerald-950">
                  Registration Validated &amp; Ready
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-emerald-800">
                  All inputs passed strict client-side RegExp checks. Start a
                  session directly or switch to Log In.
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-2 rounded-lg bg-white/90 p-3 text-xs ring-1 ring-emerald-200/80">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Full Name</dt>
                <dd className="font-semibold text-slate-900">
                  {registeredAccount.fullName}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Username</dt>
                <dd className="font-mono font-medium text-slate-800">
                  @{registeredAccount.username}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Email</dt>
                <dd className="font-mono text-slate-800 truncate">
                  {registeredAccount.email}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Role</dt>
                <dd className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
                  TRAVELER
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-2 pt-1">
              <button
                id="register-continue-btn"
                type="button"
                onClick={handleActivateRegisteredSession}
                className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold py-2.5 px-4 shadow-sm transition inline-flex items-center justify-center gap-2"
              >
                {isId
                  ? `Lanjutkan sebagai ${registeredAccount.fullName}`
                  : `Continue as ${registeredAccount.fullName}`}
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmail(registeredAccount.email);
                    setPassword("");
                    switchMode("signin");
                  }}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  {t.auth.backToSignIn}
                </button>
                <button
                  type="button"
                  onClick={handleResetRegistrationForm}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                >
                  {isId ? "Daftar Lainnya" : "Register Another"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Register Form with Real-Time RegExp Validation */
          <form
            onSubmit={handleRegisterSubmit}
            className="space-y-3.5"
            noValidate
          >
            {TEXT_REGISTER_FIELDS.map(
              ({
                field,
                id,
                label,
                labelId,
                type,
                placeholder,
                placeholderId,
                autoComplete,
                hint,
                hintId,
              }) => {
                const touched = Boolean(regTouched[field]);
                const fieldError = touched ? regErrors[field] : undefined;
                const errorId = `${id}-error`;

                return (
                  <div key={field}>
                    <label
                      htmlFor={id}
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
                    >
                      {isId ? labelId : label}
                    </label>
                    <input
                      ref={field === "fullName" ? fullNameRef : undefined}
                      id={id}
                      type={type}
                      autoComplete={autoComplete}
                      value={regInput[field]}
                      onChange={(e) => updateRegField(field, e.target.value)}
                      onBlur={() => blurRegField(field)}
                      placeholder={isId ? placeholderId : placeholder}
                      aria-invalid={Boolean(fieldError)}
                      aria-describedby={fieldError ? errorId : undefined}
                      className={getFieldInputClasses(
                        Boolean(fieldError),
                        false,
                      )}
                    />
                    {renderFieldFeedback(field, errorId, isId ? (hintId ?? hint) : hint)}
                  </div>
                );
              },
            )}

            {/* Password Input + Complexity Checklist */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="register-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  {t.auth.passwordLabel}
                </label>
                {Boolean(regTouched.password) &&
                  !regErrors.password &&
                  regInput.password.length > 0 && (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-emerald-700">
                      <Check className="size-3" /> {isId ? "Kuat" : "Strong"}
                    </span>
                  )}
              </div>
              <div className="relative">
                <input
                  id="register-password"
                  type={showRegPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={regInput.password}
                  onChange={(e) => updateRegField("password", e.target.value)}
                  onBlur={() => blurRegField("password")}
                  placeholder={isId ? "Masukkan kata sandi" : "Enter password"}
                  aria-invalid={Boolean(
                    regTouched.password && regErrors.password,
                  )}
                  aria-describedby={
                    regTouched.password && regErrors.password
                      ? "register-password-error"
                      : undefined
                  }
                  className={getFieldInputClasses(
                    Boolean(regTouched.password && regErrors.password),
                    Boolean(
                      regTouched.password &&
                        !regErrors.password &&
                        regInput.password.length > 0,
                    ),
                    true,
                  )}
                />
                <button
                  id="register-toggle-password"
                  type="button"
                  onClick={() => setShowRegPassword((v) => !v)}
                  aria-label={
                    showRegPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                >
                  {showRegPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {renderFieldFeedback("password", "register-password-error")}
            </div>

            {/* Confirm Password Input */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="register-confirm-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  {t.auth.confirmPasswordLabel}
                </label>
                {Boolean(regTouched.confirmPassword) &&
                  !regErrors.confirmPassword &&
                  regInput.confirmPassword.length > 0 && (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-emerald-700">
                      <Check className="size-3" /> {isId ? "Cocok" : "Matches"}
                    </span>
                  )}
              </div>
              <div className="relative">
                <input
                  id="register-confirm-password"
                  type={showRegConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={regInput.confirmPassword}
                  onChange={(e) =>
                    updateRegField("confirmPassword", e.target.value)
                  }
                  onBlur={() => blurRegField("confirmPassword")}
                  placeholder={isId ? "Masukkan ulang kata sandi" : "Re-enter password"}
                  aria-invalid={Boolean(
                    regTouched.confirmPassword && regErrors.confirmPassword,
                  )}
                  aria-describedby={
                    regTouched.confirmPassword && regErrors.confirmPassword
                      ? "register-confirm-password-error"
                      : undefined
                  }
                  className={getFieldInputClasses(
                    Boolean(
                      regTouched.confirmPassword && regErrors.confirmPassword,
                    ),
                    Boolean(
                      regTouched.confirmPassword &&
                        !regErrors.confirmPassword &&
                        regInput.confirmPassword.length > 0,
                    ),
                    true,
                  )}
                />
                <button
                  id="register-toggle-confirm-password"
                  type="button"
                  onClick={() => setShowRegConfirmPassword((v) => !v)}
                  aria-label={
                    showRegConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                >
                  {showRegConfirmPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              {renderFieldFeedback(
                "confirmPassword",
                "register-confirm-password-error",
              )}
            </div>

            <button
              id="register-submit-btn"
              type="submit"
              className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white text-sm font-semibold py-2.5 px-4 shadow-sm transition-all inline-flex items-center justify-center mt-1"
            >
              {t.auth.register}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
