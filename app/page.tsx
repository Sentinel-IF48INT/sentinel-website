"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import LoginModal, { type SessionUser } from "@/components/auth/login-modal";
import WelcomeModal from "@/components/onboarding/welcome-modal";
import { useLanguage } from "@/components/i18n/language-provider";
import { SentinelRadarLoader } from "@/components/ui/sentinel-radar-logo";
import { WELCOME_CURATED_DESTINATIONS } from "@/lib/welcome-destinations";

const SentinelPlatform = dynamic(
  () => import("@/components/platform/sentinel-platform"),
  {
    ssr: false,
    loading: () => <SentinelRadarLoader label="Loading SENTINEL" />,
  },
);

type GateState = "checking" | "onboarding" | "ready";

export default function SentinelEntryPage() {
  const { t } = useLanguage();
  const [gateState, setGateState] = useState<GateState>("checking");
  const [initialDestinationQuery, setInitialDestinationQuery] = useState<string>("");
  const [initialSessionUser, setInitialSessionUser] = useState<SessionUser | null>(null);
  const [loginOpen, setLoginOpen] = useState<boolean>(false);
  const [loginMode, setLoginMode] = useState<"signin" | "register">("signin");

  useEffect(() => {
    let active = true;

    (async () => {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        if (params.get("auth") === "signin") {
          window.sessionStorage.setItem("sentinel_welcome_seen", "1");
          if (active) setGateState("ready");
          return;
        }
        if (window.sessionStorage.getItem("sentinel_welcome_seen") === "1") {
          if (active) setGateState("ready");
          return;
        }
      }

      try {
        const meRes = await fetch("/api/auth/me");
        if (!active) return;
        if (meRes.ok) {
          const meData = await meRes.json();
          if (meData.authenticated && meData.user) {
            setInitialSessionUser(meData.user as SessionUser);
            if (typeof window !== "undefined") {
              window.sessionStorage.setItem("sentinel_welcome_seen", "1");
            }
            setGateState("ready");
            return;
          }
        }
      } catch {
        // Fall through to onboarding when session check fails
      }

      if (active) {
        setGateState("onboarding");
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const enterPlatform = (destinationQuery = "") => {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("sentinel_welcome_seen", "1");
    }
    if (destinationQuery) {
      setInitialDestinationQuery(destinationQuery);
    }
    setGateState("ready");
  };

  const handleOpenAuth = (mode: "signin" | "register") => {
    setLoginMode(mode);
    setLoginOpen(true);
  };

  const handleLoginSuccess = (user: SessionUser) => {
    setInitialSessionUser(user);
    setLoginOpen(false);
    enterPlatform();
  };

  if (gateState === "ready") {
    return (
      <SentinelPlatform
        initialDestinationQuery={initialDestinationQuery || undefined}
        initialSessionUser={initialSessionUser}
      />
    );
  }

  if (gateState === "checking") {
    return <SentinelRadarLoader label={t.loadingRadar} />;
  }

  return (
    <>
      <WelcomeModal
        open
        destinations={WELCOME_CURATED_DESTINATIONS}
        onBegin={(query) => enterPlatform(query)}
        onOpenAuth={handleOpenAuth}
        onDismiss={() => enterPlatform()}
      />

      <LoginModal
        open={loginOpen}
        initialMode={loginMode}
        onClose={() => setLoginOpen(false)}
        onSuccess={handleLoginSuccess}
      />
    </>
  );
}
