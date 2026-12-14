"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BellRing,
  HelpCircle,
  MapPin,
  PhoneCall,
  ShieldAlert,
} from "lucide-react";

import {
  LanguageToggle,
  useLanguage,
} from "@/components/i18n/language-provider";
import { SentinelRadarLogo } from "@/components/ui/sentinel-radar-logo";
import {
  rankCountrySuggestions,
  type SearchableCountryItem,
} from "@/lib/global-countries";

export interface WelcomeDestinationOption {
  id: string;
  iso: string;
  nameEn: string;
  nameId: string;
  riskLevel: 1 | 2 | 3 | 4;
  capital?: string;
  region?: string;
  lng?: number;
  lat?: number;
  aliases?: string[];
}

interface WelcomeModalProps {
  open: boolean;
  destinations: WelcomeDestinationOption[];
  onBegin: (destinationQuery: string) => void;
  onOpenAuth: (mode: "signin" | "register") => void;
  onDismiss: () => void;
}

function getRiskGlyph(level: 1 | 2 | 3 | 4): {
  glyph: string;
  classes: string;
} {
  if (level === 1) {
    return {
      glyph: "●",
      classes: "bg-teal-50 text-teal-900 ring-teal-600/25",
    };
  }
  if (level === 2) {
    return {
      glyph: "■",
      classes: "bg-yellow-50 text-yellow-950 ring-yellow-500/35",
    };
  }
  if (level === 3) {
    return {
      glyph: "▲",
      classes: "bg-orange-50 text-orange-950 ring-orange-600/30",
    };
  }
  return {
    glyph: "◆",
    classes: "bg-rose-50 text-rose-900 ring-rose-600/25",
  };
}

export default function WelcomeModal({
  open,
  destinations,
  onBegin,
  onOpenAuth,
  onDismiss,
}: WelcomeModalProps) {
  const { lang, t } = useLanguage();
  const [destinationInput, setDestinationInput] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [riskGuideOpen, setRiskGuideOpen] = useState(false);

  const suggestions = useMemo(() => {
    const curatedItems: SearchableCountryItem[] = destinations.map((d) => ({
      id: d.id,
      iso: d.iso,
      iso3: d.id.toUpperCase(),
      nameEn: d.nameEn,
      nameId: d.nameId,
      capital: d.capital ?? "",
      region: d.region ?? "",
      lng: d.lng ?? 0,
      lat: d.lat ?? 0,
      riskLevel: d.riskLevel,
      isCurated: true,
      aliases: d.aliases ?? [],
    }));
    return rankCountrySuggestions(destinationInput, curatedItems, 8);
  }, [destinationInput, destinations]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onDismiss();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onDismiss]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onBegin(destinationInput.trim());
  };

  return (
    <div
      id="welcome-gate-backdrop"
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#ece7dc] text-[#021B43] animate-in fade-in duration-300 font-sans"
      role="presentation"
    >
      {/* Subtle atmospheric radial glow over the frosted platform */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 left-1/4 h-[420px] w-[520px] rounded-full bg-[#00968A]/14 blur-3xl" />
        <div className="absolute bottom-0 right-1/5 h-[360px] w-[460px] rounded-full bg-[#021B43]/10 blur-3xl" />
      </div>

      {/* Architectural dashed alignment guides spanning the full screen */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        {/* Horizontal structural guide lines */}
        <div className="absolute inset-x-0 top-[14%] border-t border-dashed border-[#021B43]/15" />
        <div className="absolute inset-x-0 top-[34%] hidden sm:block border-t border-dashed border-[#021B43]/15" />
        <div className="absolute inset-x-0 top-[54%] hidden sm:block border-t border-dashed border-[#021B43]/18" />
        <div className="absolute inset-x-0 bottom-[14%] border-t border-dashed border-[#021B43]/15" />

        {/* Vertical structural guide lines */}
        <div className="absolute inset-y-0 left-[12%] hidden md:block border-l border-dashed border-[#021B43]/12" />
        <div className="absolute inset-y-0 left-[32%] hidden lg:block border-l border-dashed border-[#021B43]/14" />
        <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-[#021B43]/10" />
        <div className="absolute inset-y-0 right-[32%] hidden lg:block border-l border-dashed border-[#021B43]/14" />
        <div className="absolute inset-y-0 right-[12%] hidden md:block border-l border-dashed border-[#021B43]/12" />
      </div>

      {/* Top Utility Bar */}
      <div className="relative z-10 flex items-center justify-end gap-4 px-6 py-5 sm:px-10 sm:py-6">
        <LanguageToggle />
        <div className="flex items-center gap-2 text-xs font-semibold text-[#021B43]/80">
          <button
            id="welcome-signin-link"
            type="button"
            onClick={() => onOpenAuth("signin")}
            className="hover:text-[#00968A] transition-colors"
          >
            {t.auth.logIn}
          </button>
          <span className="text-[#021B43]/25 select-none">|</span>
          <button
            id="welcome-register-link"
            type="button"
            onClick={() => onOpenAuth("register")}
            className="hover:text-[#00968A] transition-colors"
          >
            {t.auth.register}
          </button>
        </div>
      </div>

      {/* Center Full-Screen Hero & Destination Search */}
      <div
        id="welcome-gate-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
        className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-6 py-8 sm:px-10 animate-in zoom-in-95 duration-300"
      >
        {/* Hero Brand Lockup */}
        <div className="flex flex-col items-center text-center mb-8 sm:mb-10">
          <div className="flex items-center justify-center gap-4 sm:gap-6">
            <SentinelRadarLogo />
            <h1
              id="welcome-title"
              className="text-4xl sm:text-6xl font-bold tracking-[0.22em] text-[#021B43] select-none"
            >
              SENTINEL
            </h1>
          </div>
          <p className="mt-4 text-xs sm:text-sm font-medium text-[#021B43]/70 tracking-wide max-w-2xl">
            {t.brandSubtitle}
          </p>
        </div>

        {/* Destination Search Form */}
        <form onSubmit={handleSubmit} className="w-full max-w-xl space-y-4">
          <div className="relative">
            <label
              htmlFor="welcome-destination"
              className="sr-only"
            >
              Your Destination Country
            </label>
            <div className="relative flex items-center">
              <MapPin className="size-4 sm:size-5 text-[#00968A] pointer-events-none absolute left-4 sm:left-5" />
              <input
                id="welcome-destination"
                type="text"
                autoComplete="off"
                value={destinationInput}
                onFocus={() => setDropdownOpen(true)}
                onBlur={() => {
                  window.setTimeout(() => setDropdownOpen(false), 150);
                }}
                onChange={(e) => {
                  setDestinationInput(e.target.value);
                  setDropdownOpen(true);
                }}
                placeholder={t.onboarding.searchPlaceholder}
                className="w-full rounded-full border border-[#021B43]/15 bg-white/80 backdrop-blur-xl pl-11 sm:pl-13 pr-28 sm:pr-32 py-3.5 sm:py-4 text-sm text-[#021B43] placeholder:text-[#021B43]/40 shadow-[0_14px_40px_-14px_rgba(2,27,67,0.18)] transition focus:outline-none focus:bg-white focus:border-[#00968A] focus:ring-4 focus:ring-[#00968A]/15"
              />
              <button
                id="welcome-begin-btn"
                type="submit"
                className="absolute right-1.5 sm:right-2 inline-flex items-center justify-center rounded-full bg-[#021B43]/85 hover:bg-[#00968A]/90 active:scale-[0.99] backdrop-blur-xl border border-white/35 ring-1 ring-inset ring-white/20 text-white text-xs sm:text-sm font-semibold px-5 sm:px-6 py-2.5 shadow-[0_8px_24px_-6px_rgba(2,27,67,0.35)] transition-all"
              >
                <span>{t.onboarding.begin}</span>
              </button>
            </div>

            {/* Quick-pick Dropdown */}
            {dropdownOpen && suggestions.length > 0 && (
              <div
                role="listbox"
                aria-label="Suggested destinations"
                className="absolute left-0 right-0 top-full mt-2 z-30 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-2xl p-1.5 max-h-56 overflow-y-auto"
              >
                {suggestions.map((d) => {
                  const badge = d.riskLevel ? getRiskGlyph(d.riskLevel) : null;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setDestinationInput(lang === "id" ? d.nameId : d.nameEn);
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs hover:bg-teal-50/75 transition-colors"
                    >
                      <span className="font-semibold text-slate-800">
                        {lang === "id" ? d.nameId : d.nameEn}{" "}
                        <span className="font-normal text-slate-400">
                          ({lang === "id" ? d.nameEn : d.nameId})
                        </span>
                      </span>
                      {badge && d.riskLevel ? (
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ring-1 ${badge.classes}`}
                        >
                          {badge.glyph} L{d.riskLevel}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 ring-1 ring-slate-200/80">
                          {t.onboarding.globalFeed}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </form>

        {/* Minimal Horizontal Capability Strip */}
        <ul
          aria-label="What you get with SENTINEL"
          className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs font-medium text-[#021B43]/75"
        >
          <li className="flex items-center gap-2">
            <ShieldAlert className="size-3.5 text-[#00968A] shrink-0" />
            <span>{t.onboarding.safetyLevels}</span>
            <div
              className="relative inline-flex items-center"
              onMouseEnter={() => setRiskGuideOpen(true)}
              onMouseLeave={() => setRiskGuideOpen(false)}
            >
              <button
                id="welcome-risk-guide-btn"
                type="button"
                onClick={() => setRiskGuideOpen((prev) => !prev)}
                onFocus={() => setRiskGuideOpen(true)}
                onBlur={() => setRiskGuideOpen(false)}
                aria-label={t.onboarding.riskGuideAria}
                aria-expanded={riskGuideOpen}
                className="inline-flex items-center justify-center rounded-full text-[#021B43]/45 hover:text-[#00968A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00968A] transition-colors"
              >
                <HelpCircle className="size-3.5" />
              </button>
              {riskGuideOpen && (
                <div
                  role="tooltip"
                  className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2.5 z-30 w-64 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-xl p-3 text-left"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                    {t.onboarding.riskGuideTitle}
                  </p>
                  <div className="space-y-1 text-[11px] font-normal text-slate-600">
                    <div>
                      <strong className="font-mono text-teal-700">● L1</strong>{" "}
                      {t.onboarding.riskL1}
                    </div>
                    <div>
                      <strong className="font-mono text-yellow-700">■ L2</strong>{" "}
                      {t.onboarding.riskL2}
                    </div>
                    <div>
                      <strong className="font-mono text-orange-700">▲ L3</strong>{" "}
                      {t.onboarding.riskL3}
                    </div>
                    <div>
                      <strong className="font-mono text-rose-700">◆ L4</strong>{" "}
                      {t.onboarding.riskL4}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </li>
          <li className="flex items-center gap-2">
            <BellRing className="size-3.5 text-[#00968A] shrink-0" />
            <span>{t.onboarding.bulletinsAndChecklist}</span>
          </li>
          <li className="flex items-center gap-2">
            <PhoneCall className="size-3.5 text-[#00968A] shrink-0" />
            <span>{t.onboarding.kbriAndEmergency}</span>
          </li>
        </ul>
      </div>

      {/* Bottom Utility Bar */}
      <div className="relative z-10 flex flex-col items-center gap-2.5 px-6 py-5 sm:px-10 sm:py-6">
        <p className="text-[11px] text-center text-[#021B43]/60 max-w-md leading-snug">
          {t.disclaimer.onboardingNote}
        </p>
        <button
          id="welcome-skip-btn"
          type="button"
          onClick={onDismiss}
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#021B43]/65 hover:text-[#021B43] hover:bg-white/60 transition-colors"
        >
          <span>{t.onboarding.skipToMap}</span>
          <ArrowRight className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
