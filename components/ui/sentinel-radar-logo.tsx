"use client";

import React from "react";

interface SentinelRadarLogoProps {
  className?: string;
}

/**
 * Borderless layered concentric-circle SENTINEL emblem using
 * SENTINEL's pine-teal (#00968A) and deep-navy (#021B43) at stepped opacities.
 */
export function SentinelRadarLogo({
  className = "size-14 sm:size-[72px]",
}: SentinelRadarLogoProps) {
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 80" className="relative size-full">
        {/* Layer 1: Outermost soft teal */}
        <circle cx="40" cy="40" r="38" fill="#00968A" fillOpacity={0.16} />
        {/* Layer 2: Mid-outer teal */}
        <circle cx="40" cy="40" r="30" fill="#00968A" fillOpacity={0.28} />
        {/* Layer 3: Mid teal */}
        <circle cx="40" cy="40" r="22" fill="#00968A" fillOpacity={0.55} />
        {/* Layer 4: Inner navy */}
        <circle cx="40" cy="40" r="14" fill="#021B43" fillOpacity={0.82} />
        {/* Layer 5: Solid navy core */}
        <circle cx="40" cy="40" r="6.5" fill="#021B43" fillOpacity={1} />
      </svg>
    </div>
  );
}

interface SentinelRadarLoaderProps {
  label?: string;
}

/**
 * Full-screen pulsating borderless radar loading state matching the SENTINEL editorial canvas.
 */
export function SentinelRadarLoader({
  label = "Initializing Radar",
}: SentinelRadarLoaderProps) {
  return (
    <div
      className="min-h-screen bg-[#ece7dc] flex flex-col items-center justify-center text-[#021B43] px-6"
      aria-busy="true"
      aria-label={label}
    >
      <div className="relative flex items-center justify-center size-40 sm:size-44">
        <span
          className="absolute inset-0 rounded-full bg-[#00968A]/18 animate-ping"
          style={{ animationDuration: "2.4s" }}
        />
        <span
          className="absolute inset-4 rounded-full bg-[#00968A]/25 animate-ping"
          style={{ animationDuration: "2.4s", animationDelay: "0.5s" }}
        />
        <span
          className="absolute inset-8 rounded-full bg-[#021B43]/15 animate-ping"
          style={{ animationDuration: "2.4s", animationDelay: "1s" }}
        />
        <SentinelRadarLogo className="size-20 sm:size-24" />
      </div>

      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.26em] text-[#021B43]/70">
        {label}
      </p>
    </div>
  );
}
