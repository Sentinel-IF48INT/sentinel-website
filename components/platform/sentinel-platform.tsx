// app/page.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Map,
  type MapProjectionType,
  type MapRef,
} from "@/components/ui/mapcn-marker-content";
import { RiskClusterLayer } from "@/components/ui/sentinel-globe-layers";
import {
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Search,
  RotateCcw,
  Bookmark,
  PhoneCall,
  Building2,
  UserCheck,
  RefreshCw,
  Globe,
  Compass,
  LogIn,
  LogOut,
  CheckCircle2,
  ExternalLink,
  Clock,
  Plus,
  Minus,
  Trash2,
  Info,
  X,
} from "lucide-react";
import LoginModal, { type SessionUser } from "@/components/auth/login-modal";
import DocumentChecklist from "@/components/destination/document-checklist";
import {
  LanguageToggle,
  useLanguage,
} from "@/components/i18n/language-provider";
import { SentinelRadarLogo } from "@/components/ui/sentinel-radar-logo";
import type { LiveBulletinItem, VerificationSource } from "@/lib/advisory-sync";
import {
  DESTINATION_CATALOG,
  getRequiredDocumentsForCountry,
  type RequiredDocumentItem,
} from "@/lib/destination-catalog";
import {
  DESTINATION_TRANSLATIONS_ID,
  localizeEmbassyId,
} from "@/lib/i18n-destinations";
import type { DestinationProfileDTO } from "@/lib/destination-service";
import type { RiskMetricSignal } from "@/lib/models";
import type { SourceScope } from "@/lib/source-validator";
import {
  findGlobalCountry,
  rankCountrySuggestions,
  type SearchableCountryItem,
} from "@/lib/global-countries";

type RiskCategory = "LOW" | "ELEVATED" | "CRITICAL";

interface SafetyAlert {
  id: string;
  alertId?: number;
  riskLevel?: 1 | 2 | 3 | 4;
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  date: string;
  detail: string;
  sourceName?: string;
  sourceUrl?: string;
  publishedAt?: string;
  verifiedAt?: string;
}

interface Destination {
  id: string;
  iso: string;
  nameEn: string;
  nameId: string;
  aliases: string[];
  region: string;
  capital: string;
  riskLevel: 1 | 2 | 3 | 4;
  riskCategory: RiskCategory;
  riskRationale?: string;
  metricBreakdown?: RiskMetricSignal[];
  lng: number;
  lat: number;
  imageUrl: string;
  lastUpdated: string;
  feedStatus?: "live" | "cached" | "seed";
  sources?: VerificationSource[];
  summary: string;
  alerts: SafetyAlert[];
  embassy: {
    missionName: string;
    address: string;
    hotline: string;
    localEmergency: string;
    email: string;
    sourceUrl?: string;
    verifiedAt?: string;
  };
  requiredDocuments?: RequiredDocumentItem[];
}

const INITIAL_WHITELIST_DB: Destination[] = DESTINATION_CATALOG.map((entry) => ({
  id: entry.slug,
  iso: entry.iso2,
  nameEn: entry.countryName,
  nameId: entry.nameId,
  aliases: entry.aliases,
  region: entry.region,
  capital: entry.capital,
  riskLevel: entry.riskLevel,
  riskCategory: entry.riskCategory,
  lng: entry.lng,
  lat: entry.lat,
  imageUrl: entry.imageUrl,
  lastUpdated: entry.lastUpdated,
  summary: entry.generalInfo,
  alerts: [
    {
      id: `${entry.slug}-${entry.alert.alertId}`,
      alertId: entry.alert.alertId,
      riskLevel: entry.riskLevel,
      severity: entry.alert.severity,
      title: entry.alert.title,
      date: entry.alert.date,
      detail: entry.alert.detail,
      sourceName: entry.alert.sourceName,
      sourceUrl: entry.alert.sourceUrl,
      publishedAt: entry.alert.date,
      verifiedAt: entry.alert.verifiedAt,
    },
  ],
  embassy: {
    missionName: entry.embassy.missionName,
    address: entry.embassy.address,
    hotline: entry.embassy.hotline,
    localEmergency: entry.embassy.localEmergency,
    email: entry.embassy.email,
    sourceUrl: entry.embassy.sourceUrl,
    verifiedAt: entry.embassy.verifiedAt,
  },
  requiredDocuments: getRequiredDocumentsForCountry(entry.slug, entry.riskLevel),
}));

export interface SentinelPlatformProps {
  initialDestinationQuery?: string;
  initialSessionUser?: SessionUser | null;
}

export default function SentinelPlatform({
  initialDestinationQuery,
  initialSessionUser = null,
}: SentinelPlatformProps) {
  const { lang, t } = useLanguage();
  const isId = lang === "id";
  const [countries, setCountries] = useState<Destination[]>(INITIAL_WHITELIST_DB);
  const [selectedId, setSelectedId] = useState<string>("aus");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchDropdownOpen, setSearchDropdownOpen] = useState<boolean>(false);
  const [invalidQuery, setInvalidQuery] = useState<string | null>(null);
  const [searching, setSearching] = useState<boolean>(false);
  const [searchSource, setSearchSource] = useState<string | null>(null);
  const [disclaimerOpen, setDisclaimerOpen] = useState<boolean>(false);
  const searchRequestId = useRef<number>(0);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(initialSessionUser);
  const [loginOpen, setLoginOpen] = useState<boolean>(false);
  const [loginMode, setLoginMode] = useState<"signin" | "register">("signin");
  const [loginNotice, setLoginNotice] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>(["jpn", "aus", "syr"]);
  const [watchlistNotes, setWatchlistNotes] = useState<Record<string, string>>({});
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>("");
  const [watchlistOpen, setWatchlistOpen] = useState<boolean>(false);
  const [riskFilter, setRiskFilter] = useState<"ALL" | 1 | 2 | 3 | 4>("ALL");
  const [riskGuideOpen, setRiskGuideOpen] = useState<boolean>(false);
  const [mapRiskGuideOpen, setMapRiskGuideOpen] = useState<boolean>(false);
  const [feedGuideOpen, setFeedGuideOpen] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncingFeeds, setSyncingFeeds] = useState<boolean>(false);
  const [newSourceName, setNewSourceName] = useState<string>("");
  const [newSourceUrl, setNewSourceUrl] = useState<string>("");
  const [newSourceScope, setNewSourceScope] = useState<SourceScope>("GENERAL");
  const [sourceError, setSourceError] = useState<string | null>(null);
  const [overrideRationale, setOverrideRationale] = useState<string>("");
  const [bulletinFormOpen, setBulletinFormOpen] = useState<boolean>(false);
  const [newBulletinTitle, setNewBulletinTitle] = useState<string>("");
  const [newBulletinDetail, setNewBulletinDetail] = useState<string>("");
  const [newBulletinLevel, setNewBulletinLevel] = useState<1 | 2 | 3 | 4>(2);
  const [newBulletinSourceName, setNewBulletinSourceName] = useState<string>("");
  const [newBulletinSourceUrl, setNewBulletinSourceUrl] = useState<string>("");
  const [bulletinError, setBulletinError] = useState<string | null>(null);
  const [embassyFormOpen, setEmbassyFormOpen] = useState<boolean>(false);
  const [embassyDraft, setEmbassyDraft] = useState({
    missionName: "",
    address: "",
    hotline: "",
    localEmergency: "",
    email: "",
    sourceUrl: "",
  });
  const [embassyError, setEmbassyError] = useState<string | null>(null);
  const [docFormOpen, setDocFormOpen] = useState<boolean>(false);
  const [newDocLabel, setNewDocLabel] = useState<string>("");
  const [newDocCategory, setNewDocCategory] = useState<RequiredDocumentItem["category"]>("Visa & Permit");
  const [newDocMinRisk, setNewDocMinRisk] = useState<1 | 2 | 3 | 4>(1);
  const [newDocNote, setNewDocNote] = useState<string>("");
  const [newDocSourceUrl, setNewDocSourceUrl] = useState<string>("");
  const [docError, setDocError] = useState<string | null>(null);
  const role: "traveler" | "admin" = sessionUser?.role === "ADMINISTRATOR" ? "admin" : "traveler";
  const canUseWatchlist = sessionUser?.role === "TRAVELER";
  const mapRef = useRef<MapRef | null>(null);
  const [mapProjection, setMapProjection] = useState<MapProjectionType>("globe");
  const [viewport, setViewport] = useState<{
    center: [number, number];
    zoom: number;
    bearing: number;
    pitch: number;
  }>({
    center: [118, -2],
    zoom: 1.85,
    bearing: 0,
    pitch: 0,
  });

  const activeCountry = countries.find((c) => c.id === selectedId) ?? countries[0];
  const localizedEmbassy = isId
    ? localizeEmbassyId(activeCountry.embassy, activeCountry.nameId)
    : activeCountry.embassy;

  // Open Log In modal immediately when returning from password reset (?auth=signin)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("auth") === "signin") {
      window.sessionStorage.setItem("sentinel_welcome_seen", "1");
      queueMicrotask(() => {
        setLoginMode("signin");
        setLoginOpen(true);
      });
    }
  }, []);

  // Apply initial destination chosen during onboarding
  useEffect(() => {
    if (!initialDestinationQuery) return;
    void runDestinationSearch(initialDestinationQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDestinationQuery]);

  // Restore HttpOnly session, live advisory feeds, and persisted admin overrides on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [meRes, overridesRes, advisoriesRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/admin/destinations"),
          fetch("/api/advisories"),
        ]);
        if (!active) return;
        if (meRes.ok) {
          const meData = await meRes.json();
          if (meData.authenticated && meData.user) {
            setSessionUser(meData.user as SessionUser);
          } else if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            if (params.get("auth") === "signin") {
              window.sessionStorage.setItem("sentinel_welcome_seen", "1");
              setLoginMode("signin");
              setLoginOpen(true);
            }
          }
        }
        const liveAdvisories = advisoriesRes.ok
          ? ((await advisoriesRes.json()) as {
              lastSyncedAt?: string | null;
              advisories?: Record<
                string,
                {
                  riskLevel: 1 | 2 | 3 | 4;
                  riskCategory: RiskCategory;
                  riskRationale?: string;
                  metricBreakdown?: RiskMetricSignal[];
                  lastUpdated: string;
                  feedStatus: "live" | "cached" | "seed";
                  sources: VerificationSource[];
                  liveBulletins?: LiveBulletinItem[];
                  requiredDocuments?: RequiredDocumentItem[];
                }
              >;
            })
          : null;
        if (liveAdvisories?.lastSyncedAt) {
          setLastSyncedAt(liveAdvisories.lastSyncedAt);
        }
        const overrides = overridesRes.ok
          ? ((await overridesRes.json()).overrides as Record<
              string,
              {
                riskLevel: 1 | 2 | 3 | 4;
                riskCategory: RiskCategory;
                rationale?: string;
              }
            >)
          : {};

        setCountries((prev) =>
          prev.map((c) => {
            const live = liveAdvisories?.advisories?.[c.id];
            const ov = overrides?.[c.id];
            const effectiveLevel = ov?.riskLevel ?? live?.riskLevel ?? c.riskLevel;
            const liveAlerts: SafetyAlert[] = (live?.liveBulletins ?? []).map((lb) => ({
              id: lb.id,
              riskLevel: lb.riskLevel,
              severity: lb.severity,
              title: lb.title,
              date: lb.date,
              detail: lb.detail,
              sourceName: lb.sourceName,
              sourceUrl: lb.sourceUrl,
              publishedAt: lb.publishedAt,
              verifiedAt: lb.verifiedAt,
            }));
            const existingNonLive = c.alerts.filter((a) => !a.id.startsWith("live-"));
            const mergedAlerts = [...existingNonLive, ...liveAlerts].sort(
              (a, b) => (b.riskLevel ?? 1) - (a.riskLevel ?? 1),
            );
            return {
              ...c,
              riskLevel: effectiveLevel,
              riskCategory:
                ov?.riskCategory ?? live?.riskCategory ?? c.riskCategory,
              riskRationale: ov?.rationale ?? live?.riskRationale ?? c.riskRationale,
              metricBreakdown: live?.metricBreakdown ?? c.metricBreakdown,
              lastUpdated: live?.lastUpdated ?? c.lastUpdated,
              feedStatus: live?.feedStatus ?? c.feedStatus,
              sources: live?.sources ?? c.sources,
              alerts: mergedAlerts,
              requiredDocuments:
                live?.requiredDocuments ??
                getRequiredDocumentsForCountry(c.id, effectiveLevel),
            };
          }),
        );
      } catch {
        // Ignore network errors on initial hydration
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Sync Traveler watchlist from backend when signed in
  useEffect(() => {
    if (sessionUser?.role !== "TRAVELER") return;
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/watchlist");
        if (!res.ok || !active) return;
        const data = await res.json();
        if (Array.isArray(data.items)) {
          setWatchlist(
            data.items.map((item: { slug: string }) => item.slug),
          );
          const notesMap: Record<string, string> = {};
          for (const item of data.items as Array<{
            slug: string;
            reminderNote?: string | null;
          }>) {
            if (item.reminderNote) notesMap[item.slug] = item.reminderNote;
          }
          setWatchlistNotes(notesMap);
        }
      } catch {
        // Keep local state if offline
      }
    })();
    return () => {
      active = false;
    };
  }, [sessionUser]);

  const handleSelectCountry = (country: Destination, refreshRemote = true) => {
    setInvalidQuery(null);
    setSelectedId(country.id);
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: [country.lng, country.lat],
        zoom: 4,
        duration: 1100,
        essential: true,
      });
    } else {
      setViewport((prev) => ({
        ...prev,
        center: [country.lng, country.lat],
        zoom: 4,
      }));
    }
    if (refreshRemote) {
      void refreshCountryProfile(country.nameEn);
    }
  };

  const mergeProfileIntoCountries = (
    profile: DestinationProfileDTO,
    prevCountries: Destination[],
  ): Destination => {
    const slug =
      profile.slug ?? profile.destination.isoAlpha3Code.toLowerCase();
    const baseCountry =
      prevCountries.find(
        (c) =>
          c.id === slug ||
          c.nameEn.toLowerCase() === profile.countryName.toLowerCase() ||
          c.iso.toLowerCase() === profile.iso2.toLowerCase(),
      ) ?? prevCountries[0];

    return {
      ...baseCountry,
      id: slug,
      iso: profile.iso2 ?? baseCountry.iso,
      nameEn: profile.countryName ?? baseCountry.nameEn,
      nameId: profile.nameId ?? baseCountry.nameId,
      region: profile.region ?? baseCountry.region,
      capital: profile.capital ?? baseCountry.capital,
      riskLevel: profile.riskLevel,
      riskCategory: profile.riskCategory,
      riskRationale: profile.riskRationale ?? baseCountry.riskRationale,
      metricBreakdown: profile.metricBreakdown ?? baseCountry.metricBreakdown,
      lng: profile.lng ?? baseCountry.lng,
      lat: profile.lat ?? baseCountry.lat,
      imageUrl: profile.imageUrl ?? baseCountry.imageUrl,
      lastUpdated: profile.lastUpdated ?? baseCountry.lastUpdated,
      feedStatus: profile.feedStatus ?? baseCountry.feedStatus,
      sources: profile.sources ?? baseCountry.sources,
      summary: profile.summary ?? profile.generalInfo ?? baseCountry.summary,
      alerts: profile.activeAlerts.map((a) => ({
        id: a.id ?? `${slug}-${a.alertId}`,
        alertId: a.alertId,
        riskLevel: a.riskLevel,
        severity: a.severity,
        title: a.title,
        date: a.date,
        detail: a.detail,
        sourceName: a.sourceName,
        sourceUrl: a.sourceUrl,
        publishedAt: a.publishedAt,
        verifiedAt: a.verifiedAt,
      })),
      embassy: profile.embassy ?? baseCountry.embassy,
      requiredDocuments:
        profile.requiredDocuments ??
        getRequiredDocumentsForCountry(slug, profile.riskLevel),
    };
  };

  const refreshCountryProfile = async (queryName: string) => {
    try {
      const res = await fetch(
        `/api/destinations?q=${encodeURIComponent(queryName)}`,
      );
      if (!res.ok) return;
      const data = await res.json();
      const profile = data.profile as DestinationProfileDTO | null;
      if (!profile) return;
      setCountries((prev) => {
        const matched = mergeProfileIntoCountries(profile, prev);
        const exists = prev.some((c) => c.id === matched.id);
        return exists
          ? prev.map((c) => (c.id === matched.id ? matched : c))
          : [...prev, matched];
      });
    } catch {
      // Keep current cached state when offline
    }
  };

  /** UC-01 / UC-10: <<boundary>> → GET /api/destinations?q=… (<<controller>>). */
  const runDestinationSearch = async (rawQueryInput: string) => {
    const raw = rawQueryInput.trim();
    setSearchQuery(rawQueryInput);

    // 1. Validate input length locally (Alternative Flow 3a)
    if (!raw || raw.length > 80) {
      setSearchSource(null);
      setInvalidQuery(rawQueryInput || "[EMPTY INPUT]");
      return;
    }

    // 2. Set searching state
    const requestId = ++searchRequestId.current;
    setSearching(true);

    try {
      // 3. Fetch from Controller API route
      const res = await fetch(`/api/destinations?q=${encodeURIComponent(raw)}`);

      // 4. If !res.ok (404 / 400), trigger the Alternative Flow UI
      if (!res.ok) {
        if (requestId === searchRequestId.current) {
          setSearchSource(null);
          setInvalidQuery(rawQueryInput);
        }
        return;
      }

      const data = await res.json();
      if (requestId !== searchRequestId.current) return;

      const profile = data.profile as DestinationProfileDTO | null;
      if (!profile) {
        setSearchSource(null);
        setInvalidQuery(rawQueryInput);
        return;
      }

      // 5. If 200 OK, merge profile and update selected country via handleSelectCountry(matched, false)
      const matched = mergeProfileIntoCountries(profile, countries);

      setCountries((prev) => {
        const exists = prev.some((c) => c.id === matched.id);
        return exists
          ? prev.map((c) => (c.id === matched.id ? matched : c))
          : [...prev, matched];
      });
      setSearchSource((data.dataSource as string) ?? "demo-seed");
      handleSelectCountry(matched, false);
    } catch {
      if (requestId !== searchRequestId.current) return;
      // 6. Graceful local fallback when API is offline
      const norm = raw.replace(/\s+/g, " ").toLowerCase();
      const matched = countries.find(
        (c) =>
          c.nameEn.toLowerCase() === norm ||
          c.nameId.toLowerCase() === norm ||
          c.iso.toLowerCase() === norm ||
          c.aliases.includes(norm)
      );
      if (matched) {
        setSearchSource("local-fallback");
        handleSelectCountry(matched);
      } else {
        const globalFallback = findGlobalCountry(raw);
        if (globalFallback) {
          const synthetic: Destination = {
            ...countries[0],
            id: globalFallback.slug,
            iso: globalFallback.iso2,
            nameEn: globalFallback.nameEn,
            nameId: globalFallback.nameId,
            aliases: globalFallback.aliases,
            region: globalFallback.region,
            capital: globalFallback.capital,
            riskLevel: 1,
            riskCategory: "LOW",
            lng: globalFallback.lng,
            lat: globalFallback.lat,
            imageUrl:
              "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=400&q=80",
            lastUpdated: new Date().toISOString().slice(0, 10),
            feedStatus: "seed",
            sources: [],
            summary: `Global travel safety profile for ${globalFallback.nameEn} (${globalFallback.nameId}). Verify entry requirements and register via Kemlu Peduli WNI before departure.`,
            alerts: [
              {
                id: `${globalFallback.slug}-offline-1`,
                severity: "INFO",
                title: `General Travel Advisory — ${globalFallback.nameEn}`,
                date: new Date().toISOString().slice(0, 10),
                detail: `Monitor local conditions and Kemlu Safe Travel updates for ${globalFallback.nameEn}.`,
              },
            ],
            embassy: {
              missionName: `KBRI / Indonesian Mission (${globalFallback.region} — via Kemlu RI)`,
              address: `Consult Kemlu Safe Travel / Peduli WNI for accredited KBRI serving ${globalFallback.nameEn}`,
              hotline: "+62 812-9007-0027 (Kemlu WNI 24/7)",
              localEmergency: "112 / 911",
              email: "perlindungan.wni@kemlu.go.id",
            },
          };
          setCountries((prev) =>
            prev.some((c) => c.id === synthetic.id)
              ? prev
              : [...prev, synthetic]
          );
          setSearchSource("local-fallback");
          handleSelectCountry(synthetic);
        } else {
          setSearchSource(null);
          setInvalidQuery(rawQueryInput);
        }
      }
    } finally {
      if (requestId === searchRequestId.current) {
        setSearching(false);
      }
    }
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runDestinationSearch(searchQuery);
  };

  const handleLoginSuccess = (user: SessionUser) => {
    setSessionUser(user);
    setLoginOpen(false);
    setLoginNotice(`Signed in as ${user.fullName}.`);
    window.setTimeout(() => setLoginNotice(null), 5000);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors
    }
    setSessionUser(null);
    setLoginNotice(null);
  };

  const toggleWatchlist = async (id: string) => {
    if (!sessionUser) {
      setLoginOpen(true);
      return;
    }
    if (!canUseWatchlist) return;
    const isSaved = watchlist.includes(id);
    setWatchlist((prev) =>
      isSaved ? prev.filter((item) => item !== id) : [id, ...prev]
    );
    try {
      if (isSaved) {
        await fetch(`/api/watchlist?slug=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
      } else {
        await fetch("/api/watchlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ countrySlug: id }),
        });
      }
    } catch {
      // Keep optimistic state if offline
    }
  };

  const saveWatchlistNote = async (slug: string) => {
    const trimmed = noteDraft.trim().slice(0, 255);
    setWatchlistNotes((prev) => {
      const next = { ...prev };
      if (trimmed) next[slug] = trimmed;
      else delete next[slug];
      return next;
    });
    setEditingNoteId(null);
    try {
      await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ countrySlug: slug, reminderNote: trimmed }),
      });
    } catch {
      // Keep optimistic note if offline
    }
  };

  const formatUpdatedLabel = (isoOrDate: string) => {
    const parsed = new Date(isoOrDate);
    if (Number.isNaN(parsed.getTime())) return isoOrDate;
    return parsed.toLocaleString("en-GB", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleSyncLiveApis = async () => {
    setSyncingFeeds(true);
    try {
      const res = await fetch("/api/admin/sync-advisories", { method: "POST" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.lastSyncedAt) setLastSyncedAt(data.lastSyncedAt as string);
      const advisories = data.advisories as Record<
        string,
        {
          riskLevel: 1 | 2 | 3 | 4;
          riskCategory: RiskCategory;
          riskRationale?: string;
          metricBreakdown?: RiskMetricSignal[];
          lastUpdated: string;
          feedStatus: "live" | "cached" | "seed";
          sources: VerificationSource[];
          liveBulletins?: LiveBulletinItem[];
        }
      >;
      if (advisories) {
        setCountries((prev) =>
          prev.map((c) => {
            const ov = advisories[c.id];
            if (!ov) return c;
            const liveAlerts: SafetyAlert[] = (ov.liveBulletins ?? []).map((lb) => ({
              id: lb.id,
              riskLevel: lb.riskLevel,
              severity: lb.severity,
              title: lb.title,
              date: lb.date,
              detail: lb.detail,
              sourceName: lb.sourceName,
              sourceUrl: lb.sourceUrl,
              publishedAt: lb.publishedAt,
              verifiedAt: lb.verifiedAt,
            }));
            const existingNonLive = c.alerts.filter((a) => !a.id.startsWith("live-"));
            const mergedAlerts = [...existingNonLive, ...liveAlerts].sort(
              (a, b) => (b.riskLevel ?? 1) - (a.riskLevel ?? 1),
            );
            return {
              ...c,
              riskLevel: ov.riskLevel,
              riskCategory: ov.riskCategory,
              riskRationale: ov.riskRationale ?? c.riskRationale,
              metricBreakdown: ov.metricBreakdown ?? c.metricBreakdown,
              lastUpdated: ov.lastUpdated,
              feedStatus: ov.feedStatus,
              sources: ov.sources,
              alerts: mergedAlerts,
              requiredDocuments: getRequiredDocumentsForCountry(c.id, ov.riskLevel),
            };
          }),
        );
      }
      await refreshCountryProfile(activeCountry.nameEn);
    } finally {
      setSyncingFeeds(false);
    }
  };

  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setSourceError(null);
    const name = newSourceName.trim();
    const url = newSourceUrl.trim();
    if (!name || !url) {
      setSourceError("Please enter both source name and https:// URL.");
      return;
    }
    try {
      const res = await fetch("/api/admin/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          countrySlug: activeCountry.id,
          name,
          url,
          scope: newSourceScope,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setSourceError(data.error ?? "Failed to add verification source.");
        return;
      }
      const created = data.source as VerificationSource;
      setCountries((prev) =>
        prev.map((c) =>
          c.id === activeCountry.id
            ? { ...c, sources: [created, ...(c.sources ?? [])] }
            : c,
        ),
      );
      setNewSourceName("");
      setNewSourceUrl("");
    } catch {
      setSourceError("Network error while adding source.");
    }
  };

  const handleDeleteSource = async (sourceId: string) => {
    setCountries((prev) =>
      prev.map((c) =>
        c.id === activeCountry.id
          ? {
              ...c,
              sources: (c.sources ?? []).filter((s) => s.id !== sourceId),
            }
          : c,
      ),
    );
    try {
      await fetch(
        `/api/admin/sources?slug=${encodeURIComponent(activeCountry.id)}&id=${encodeURIComponent(sourceId)}`,
        { method: "DELETE" },
      );
    } catch {
      // Keep optimistic removal
    }
  };

  const handleAddBulletin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBulletinError(null);
    try {
      const res = await fetch("/api/admin/bulletins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          countrySlug: activeCountry.id,
          riskLevel: newBulletinLevel,
          title: newBulletinTitle,
          detail: newBulletinDetail,
          sourceName: newBulletinSourceName || "Kemlu RI / Admin Verified",
          sourceUrl: newBulletinSourceUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBulletinError(data.error ?? "Failed to publish bulletin.");
        return;
      }
      const created = data.bulletin as SafetyAlert;
      setCountries((prev) =>
        prev.map((c) =>
          c.id === activeCountry.id
            ? { ...c, alerts: [created, ...c.alerts] }
            : c,
        ),
      );
      setNewBulletinTitle("");
      setNewBulletinDetail("");
      setNewBulletinSourceName("");
      setNewBulletinSourceUrl("");
      setBulletinFormOpen(false);
    } catch {
      setBulletinError("Network error while publishing bulletin.");
    }
  };

  const handleDeleteBulletin = async (alert: SafetyAlert) => {
    if (!alert.alertId) return;
    setCountries((prev) =>
      prev.map((c) =>
        c.id === activeCountry.id
          ? { ...c, alerts: c.alerts.filter((a) => a.id !== alert.id) }
          : c,
      ),
    );
    try {
      await fetch(
        `/api/admin/bulletins?slug=${encodeURIComponent(activeCountry.id)}&alertId=${alert.alertId}`,
        { method: "DELETE" },
      );
    } catch {
      // Keep optimistic removal
    }
  };

  const handleSaveEmbassy = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmbassyError(null);
    try {
      const res = await fetch("/api/admin/embassies", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          countrySlug: activeCountry.id,
          ...embassyDraft,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setEmbassyError(data.error ?? "Failed to update consular contact.");
        return;
      }
      setCountries((prev) =>
        prev.map((c) =>
          c.id === activeCountry.id ? { ...c, embassy: data.embassy } : c,
        ),
      );
      setEmbassyFormOpen(false);
    } catch {
      setEmbassyError("Network error while saving consular contact.");
    }
  };

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    setDocError(null);
    try {
      const res = await fetch("/api/admin/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          countrySlug: activeCountry.id,
          label: newDocLabel,
          category: newDocCategory,
          mandatory: true,
          minRiskLevel: newDocMinRisk,
          note: newDocNote,
          sourceUrl: newDocSourceUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setDocError(data.error ?? "Failed to save document rule.");
        return;
      }
      const created = data.document as RequiredDocumentItem;
      setCountries((prev) =>
        prev.map((c) =>
          c.id === activeCountry.id
            ? {
                ...c,
                requiredDocuments: [
                  ...(c.requiredDocuments ??
                    getRequiredDocumentsForCountry(c.id, c.riskLevel)),
                  created,
                ],
              }
            : c,
        ),
      );
      setNewDocLabel("");
      setNewDocNote("");
      setNewDocSourceUrl("");
      setDocFormOpen(false);
    } catch {
      setDocError("Network error while saving document rule.");
    }
  };

  const resetWorldView = () => {
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: [118, -2],
        zoom: 1.85,
        bearing: 0,
        pitch: 0,
        duration: 900,
        essential: true,
      });
    } else {
      setViewport({
        center: [118, -2],
        zoom: 1.85,
        bearing: 0,
        pitch: 0,
      });
    }
  };

  const getRiskStyle = (level: 1 | 2 | 3 | 4) => {
    if (level === 1) {
      return {
        glyph: "●",
        badge: t.risk.l1Badge,
        code: "L1",
        sub: t.risk.l1Sub,
        bannerBg:
          "bg-gradient-to-br from-teal-50/65 via-white/45 to-emerald-50/50 backdrop-blur-2xl ring-1 ring-teal-500/25 border border-white/75 border-l-4 border-l-teal-600 shadow-[0_14px_38px_-10px_rgba(13,148,136,0.16)] text-slate-900",
        iconWrap: "bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-sm shadow-teal-600/25",
        badgeBg:
          "bg-teal-100/90 text-teal-950 ring-1 ring-teal-600/25",
        subText: "text-teal-800",
        pinBg: "bg-teal-600 border-white",
        chipIdle:
          "bg-white/50 backdrop-blur-md text-slate-800 ring-1 ring-white/75 hover:bg-teal-50/75 hover:text-teal-950 hover:ring-teal-300",
        chipActive:
          "bg-gradient-to-r from-teal-600 to-emerald-600 text-white ring-2 ring-teal-600/30 shadow-sm",
        chipCode: "text-teal-700",
        Icon: ShieldCheck,
      };
    }
    if (level === 2) {
      return {
        glyph: "■",
        badge: t.risk.l2Badge,
        code: "L2",
        sub: t.risk.l2Sub,
        bannerBg:
          "bg-gradient-to-br from-yellow-50/70 via-white/45 to-amber-50/45 backdrop-blur-2xl ring-1 ring-yellow-500/35 border border-white/75 border-l-4 border-l-yellow-500 shadow-[0_14px_38px_-10px_rgba(234,179,8,0.18)] text-slate-900",
        iconWrap: "bg-gradient-to-br from-yellow-400 to-amber-500 text-slate-950 shadow-sm shadow-yellow-500/25",
        badgeBg: "bg-yellow-100/95 text-yellow-950 ring-1 ring-yellow-600/30",
        subText: "text-yellow-900",
        pinBg: "bg-yellow-500 border-white",
        chipIdle:
          "bg-white/50 backdrop-blur-md text-slate-800 ring-1 ring-white/75 hover:bg-yellow-50/85 hover:text-yellow-950 hover:ring-yellow-400",
        chipActive:
          "bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-950 ring-2 ring-yellow-500/35 shadow-sm",
        chipCode: "text-yellow-700",
        Icon: AlertTriangle,
      };
    }
    if (level === 3) {
      return {
        glyph: "▲",
        badge: t.risk.l3Badge,
        code: "L3",
        sub: t.risk.l3Sub,
        bannerBg:
          "bg-gradient-to-br from-orange-50/65 via-white/45 to-amber-50/45 backdrop-blur-2xl ring-1 ring-orange-500/35 border border-white/75 border-l-4 border-l-orange-600 shadow-[0_14px_38px_-10px_rgba(234,88,12,0.18)] text-slate-900",
        iconWrap: "bg-gradient-to-br from-orange-500 to-orange-700 text-white shadow-sm shadow-orange-600/25",
        badgeBg: "bg-orange-100/90 text-orange-950 ring-1 ring-orange-600/30",
        subText: "text-orange-800",
        pinBg: "bg-orange-600 border-white",
        chipIdle:
          "bg-white/50 backdrop-blur-md text-slate-800 ring-1 ring-white/75 hover:bg-orange-50/85 hover:text-orange-950 hover:ring-orange-400",
        chipActive:
          "bg-gradient-to-r from-orange-600 to-orange-500 text-white ring-2 ring-orange-600/30 shadow-sm",
        chipCode: "text-orange-700",
        Icon: AlertTriangle,
      };
    }
    return {
      glyph: "◆",
      badge: t.risk.l4Badge,
      code: "L4",
      sub: t.risk.l4Sub,
      bannerBg:
        "bg-gradient-to-br from-rose-50/60 via-white/45 to-red-50/45 backdrop-blur-2xl ring-1 ring-rose-500/30 border border-white/75 border-l-4 border-l-rose-600 shadow-[0_14px_38px_-10px_rgba(225,29,72,0.18)] text-slate-900",
      iconWrap: "bg-gradient-to-br from-rose-600 to-red-700 text-white shadow-sm shadow-rose-600/25",
      badgeBg: "bg-rose-100/90 text-rose-950 ring-1 ring-rose-600/25",
      subText: "text-rose-800",
      pinBg: "bg-rose-600 border-white",
      chipIdle:
        "bg-white/50 backdrop-blur-md text-slate-800 ring-1 ring-white/75 hover:bg-rose-50/80 hover:text-rose-950 hover:ring-rose-300",
      chipActive:
        "bg-gradient-to-r from-rose-600 to-red-600 text-white ring-2 ring-rose-600/30 shadow-sm",
      chipCode: "text-rose-700",
      Icon: ShieldAlert,
    };
  };

  const activeTheme = getRiskStyle(activeCountry.riskLevel);
  const ActiveIcon = activeTheme.Icon;
  const filteredCountries =
    riskFilter === "ALL"
      ? countries
      : countries.filter((c) => c.riskLevel === riskFilter);

  return (
    <div className="min-h-screen sentinel-mesh-bg text-slate-900 font-sans antialiased pb-24 md:pb-10">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/55 backdrop-blur-2xl border-b border-white/70 shadow-[0_4px_24px_rgba(2,27,67,0.05)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <SentinelRadarLogo className="size-10" />
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-[0.22em] text-[#021B43]">
                SENTINEL
              </h1>
              <p className="text-xs font-medium text-[#021B43]/70">
                {t.brandSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageToggle />
            <button
              id="watchlist-toggle-btn"
              type="button"
              onClick={() => setWatchlistOpen((v) => !v)}
              aria-expanded={watchlistOpen}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ring-1 ${
                watchlistOpen
                  ? "bg-[#021B43] text-white ring-[#021B43]"
                  : "bg-white/80 hover:bg-white text-[#021B43] ring-slate-200/80"
              }`}
            >
              <Bookmark className={`size-3.5 ${watchlistOpen ? "text-teal-300" : "text-[#00968A]"}`} />
              <span>{t.platform.watchlistTitle}</span>
              <span
                className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full ${
                  watchlistOpen
                    ? "bg-white/15 text-white"
                    : "bg-teal-50 text-teal-800"
                }`}
              >
                {canUseWatchlist ? watchlist.length : 0}
              </span>
            </button>
            {sessionUser ? (
              <>
                <div
                  id="session-badge"
                  className="inline-flex items-center gap-2 bg-slate-900 text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-2xs"
                >
                  <UserCheck className="size-4 text-teal-400" />
                  <span>{sessionUser.fullName}</span>
                  <span className="font-mono bg-white/15 text-teal-200 px-2 py-0.5 rounded-md text-[10px] tracking-wider">
                    {sessionUser.role === "ADMINISTRATOR"
                      ? "ADMIN"
                      : isId
                        ? "PELANCONG • WNI"
                        : "TRAVELER • WNI"}
                  </span>
                </div>
                <button
                  id="logout-btn"
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 ring-1 ring-slate-200 text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors"
                >
                  <LogOut className="size-3.5" /> {t.auth.signOut}
                </button>
              </>
            ) : (
              <button
                id="open-login-btn"
                type="button"
                onClick={() => setLoginOpen(true)}
                className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-all"
              >
                <LogIn className="size-4" /> {t.auth.logIn}
              </button>
            )}
          </div>
        </div>
      </header>

      <LoginModal
        open={loginOpen}
        initialMode={loginMode}
        onClose={() => setLoginOpen(false)}
        onSuccess={handleLoginSuccess}
      />

      {loginNotice && (
        <div
          id="login-success-toast"
          role="status"
          className="fixed bottom-5 right-5 z-40 max-w-sm flex items-start gap-2.5 bg-slate-900 text-white text-xs font-medium px-4 py-3.5 rounded-xl shadow-xl ring-1 ring-white/10 border-l-4 border-teal-400 animate-in slide-in-from-bottom-4 fade-in duration-200"
        >
          <CheckCircle2 className="size-4 text-teal-400 shrink-0 mt-0.5" />
          <span>{loginNotice}</span>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        {/* Administrator Override Bar */}
        {role === "admin" && (
          <section className="sentinel-no-print rounded-2xl bg-slate-900 text-white p-5 shadow-sm ring-1 ring-slate-800 border-l-4 border-l-teal-400 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 text-sm font-semibold flex-1">
              <div className="flex items-center gap-2 shrink-0">
                <RefreshCw className="size-4 text-teal-400" />
                <span>
                  Admin Override:{" "}
                  <span className="text-teal-300 font-bold">
                    {activeCountry.nameEn}
                  </span>
                </span>
              </div>
              <input
                type="text"
                value={overrideRationale}
                onChange={(e) => setOverrideRationale(e.target.value)}
                placeholder="Verification rationale (e.g., Kemlu RI circular)"
                className="flex-1 rounded-lg bg-slate-800 border border-slate-700 px-3 py-1.5 text-xs font-normal text-white placeholder:text-slate-400 focus:outline-none focus:border-teal-400"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {([1, 2, 3, 4] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={async () => {
                    const nextCategory: RiskCategory =
                      lvl === 1
                        ? "LOW"
                        : lvl === 4
                          ? "CRITICAL"
                          : "ELEVATED";
                    const rationaleText =
                      overrideRationale.trim() ||
                      `Administrator verified Level ${lvl} assessment.`;
                    setCountries((prev) =>
                      prev.map((c) =>
                        c.id === activeCountry.id
                          ? {
                              ...c,
                              riskLevel: lvl,
                              riskCategory: nextCategory,
                              riskRationale: rationaleText,
                              requiredDocuments: getRequiredDocumentsForCountry(
                                c.id,
                                lvl,
                              ),
                            }
                          : c,
                      ),
                    );
                    try {
                      await fetch("/api/admin/destinations", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          countrySlug: activeCountry.id,
                          riskLevel: lvl,
                          rationale: rationaleText,
                        }),
                      });
                      await refreshCountryProfile(activeCountry.nameEn);
                    } catch {
                      // Keep optimistic UI state if offline
                    }
                  }}
                  className={`font-mono text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
                    activeCountry.riskLevel === lvl
                      ? "bg-teal-500 text-slate-950 shadow-xs"
                      : "bg-slate-800 text-slate-300 ring-1 ring-slate-700 hover:bg-slate-700"
                  }`}
                >
                  Set L{lvl}
                </button>
              ))}
              <button
                id="admin-sync-live-btn"
                type="button"
                disabled={syncingFeeds}
                onClick={handleSyncLiveApis}
                className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-[#00968A] hover:bg-teal-600 disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
              >
                <RefreshCw
                  className={`size-3.5 ${syncingFeeds ? "animate-spin" : ""}`}
                />
                {syncingFeeds ? "Syncing…" : "Sync Live API"}
              </button>
            </div>
          </section>
        )}

        {/* Search Section (Full width, zero layout shift) */}
        <section id="search-section" className="sentinel-no-print sentinel-glass rounded-3xl p-6">
            <form onSubmit={handleSearchSubmit} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="country-search"
                  className="block text-sm font-bold tracking-tight text-slate-900"
                >
                  {t.platform.searchSectionTitle}
                </label>
                <span className="text-xs text-slate-500">
                  {t.platform.searchIndexHint}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="size-4 text-slate-400 pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="country-search"
                    type="text"
                    autoComplete="off"
                    value={searchQuery}
                    onFocus={() => setSearchDropdownOpen(true)}
                    onBlur={() => {
                      window.setTimeout(() => setSearchDropdownOpen(false), 150);
                    }}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchDropdownOpen(true);
                    }}
                    placeholder={t.platform.searchPlaceholder}
                    className="w-full rounded-2xl border border-white/80 bg-white/55 backdrop-blur-md pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 transition focus:outline-none focus:bg-white/85 focus:border-[#00968A] focus:ring-4 focus:ring-teal-500/15"
                  />
                  {searchDropdownOpen && searchQuery.trim().length > 0 && (() => {
                    const curatedItems: SearchableCountryItem[] = countries.map((c) => ({
                      id: c.id,
                      iso: c.iso,
                      iso3: c.id.toUpperCase(),
                      nameEn: c.nameEn,
                      nameId: c.nameId,
                      capital: c.capital,
                      region: c.region,
                      lng: c.lng,
                      lat: c.lat,
                      riskLevel: c.riskLevel,
                      isCurated: INITIAL_WHITELIST_DB.some((w) => w.id === c.id),
                      aliases: c.aliases,
                    }));
                    const hits = rankCountrySuggestions(searchQuery, curatedItems, 8);
                    if (hits.length === 0) return null;
                    return (
                      <div
                        role="listbox"
                        aria-label="Country search suggestions"
                        className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-xl p-1.5 max-h-60 overflow-y-auto"
                      >
                        {hits.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setSearchDropdownOpen(false);
                              void runDestinationSearch(item.nameEn);
                            }}
                            className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-teal-50/70 transition-colors"
                          >
                            <span className="font-semibold text-slate-800">
                              {isId ? item.nameId : item.nameEn}{" "}
                              <span className="font-normal text-slate-400">
                                ({isId ? item.nameEn : item.nameId})
                              </span>
                            </span>
                            {item.isCurated && item.riskLevel ? (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 ring-1 ring-teal-600/20">
                                {isId ? "Terverifikasi" : "Verified"} · L{item.riskLevel}
                              </span>
                            ) : (
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 ring-1 ring-slate-200/80">
                                {t.onboarding.globalFeed}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    );
                  })()}
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={searching}
                    className="rounded-2xl bg-gradient-to-r from-[#00968A] to-teal-700 hover:brightness-105 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm px-5 py-2.5 shadow-sm shadow-teal-700/20 transition-all inline-flex items-center justify-center gap-2"
                  >
                    <Search className="size-4" />
                    {searching ? t.platform.searchingButton : t.platform.searchButton}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setInvalidQuery(null);
                      setSearchSource(null);
                      setRiskFilter("ALL");
                      handleSelectCountry(countries[0]);
                    }}
                    className="rounded-2xl bg-white/80 hover:bg-white text-slate-700 ring-1 ring-slate-200/80 font-medium text-sm px-3.5 py-2.5 transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="size-3.5" /> Reset
                  </button>
                </div>
              </div>

              {/* Risk Level Filter Pills (L1–L4 Geopolitical Threat Triage) */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {(
                  [
                    {
                      key: "ALL",
                      label: `${isId ? "Semua" : "All"} (${countries.length})`,
                      idleClass: "bg-slate-100/80 text-slate-600 hover:bg-slate-200/70",
                      activeClass: "bg-[#021B43] text-white shadow-xs",
                    },
                    {
                      key: 1,
                      label: `● L1 ${isId ? "Risiko Rendah" : "Low Risk"} (${countries.filter((c) => c.riskLevel === 1).length})`,
                      idleClass: "bg-teal-50/90 text-teal-900 ring-1 ring-teal-600/20 hover:bg-teal-100/80",
                      activeClass: "bg-teal-700 text-white shadow-xs",
                    },
                    {
                      key: 2,
                      label: `■ L2 ${isId ? "Waspada" : "Caution"} (${countries.filter((c) => c.riskLevel === 2).length})`,
                      idleClass: "bg-yellow-50/90 text-yellow-950 ring-1 ring-yellow-500/35 hover:bg-yellow-100/80",
                      activeClass: "bg-yellow-500 text-slate-950 shadow-xs",
                    },
                    {
                      key: 3,
                      label: `▲ L3 ${isId ? "Waspada Tinggi" : "High Caution"} (${countries.filter((c) => c.riskLevel === 3).length})`,
                      idleClass: "bg-orange-50/90 text-orange-950 ring-1 ring-orange-600/25 hover:bg-orange-100/80",
                      activeClass: "bg-orange-600 text-white shadow-xs",
                    },
                    {
                      key: 4,
                      label: `◆ L4 ${isId ? "Kritis" : "Critical"} (${countries.filter((c) => c.riskLevel === 4).length})`,
                      idleClass: "bg-rose-50/90 text-rose-950 ring-1 ring-rose-600/20 hover:bg-rose-100/80",
                      activeClass: "bg-rose-600 text-white shadow-xs",
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={String(tab.key)}
                    type="button"
                    onClick={() => setRiskFilter(tab.key)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                      riskFilter === tab.key ? tab.activeClass : tab.idleClass
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
                <button
                  type="button"
                  aria-expanded={riskGuideOpen}
                  aria-controls="search-risk-guide"
                  onClick={() => setRiskGuideOpen((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:text-[#00968A] hover:bg-teal-50/70 ring-1 ring-slate-200/80 transition-colors"
                >
                  <Info className="size-3" />
                  Risk Level Guide
                </button>
              </div>

              {riskGuideOpen && (
                <div
                  id="search-risk-guide"
                  role="region"
                  aria-label="Risk Level Guide"
                  className="rounded-2xl bg-white/85 backdrop-blur-md p-3.5 ring-1 ring-slate-200/80 text-xs text-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-2"
                >
                  <div className="flex items-start gap-2">
                    <span className="font-mono text-[11px] font-semibold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded-md ring-1 ring-teal-600/25 shrink-0">
                      ● L1
                    </span>
                    <span>
                      <strong className="text-slate-900">Low Risk</strong> —
                      Exercise normal precautions.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-mono text-[11px] font-semibold text-yellow-900 bg-yellow-50 px-1.5 py-0.5 rounded-md ring-1 ring-yellow-500/35 shrink-0">
                      ■ L2
                    </span>
                    <span>
                      <strong className="text-slate-900">
                        {isId ? "Waspada" : "Caution"}
                      </strong>{" "}
                      — {t.risk.guideL2.replace(/^[^—]+—\s*/, "")}
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-mono text-[11px] font-semibold text-orange-900 bg-orange-50 px-1.5 py-0.5 rounded-md ring-1 ring-orange-600/30 shrink-0">
                      ▲ L3
                    </span>
                    <span>
                      <strong className="text-slate-900">High Caution</strong> —
                      Reconsider non-essential travel.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-mono text-[11px] font-semibold text-rose-800 bg-rose-50 px-1.5 py-0.5 rounded-md ring-1 ring-rose-600/25 shrink-0">
                      ◆ L4
                    </span>
                    <span>
                      <strong className="text-slate-900">Critical</strong> — Do
                      not travel; keep KBRI SOS ready.
                    </span>
                  </div>
                </div>
              )}

              {/* Quick-Select Country Chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {filteredCountries.map((c) => {
                  const chipStyle = getRiskStyle(c.riskLevel);
                  const isActive = c.id === selectedId && !invalidQuery;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCountry(c)}
                      className={`rounded-xl text-xs font-medium px-3 py-1.5 transition-all inline-flex items-center gap-1.5 ${
                        isActive ? chipStyle.chipActive : chipStyle.chipIdle
                      }`}
                    >
                      <span
                        className={`font-mono text-[10px] font-semibold ${
                          isActive ? "text-white/95" : chipStyle.chipCode
                        }`}
                      >
                        {chipStyle.glyph} L{c.riskLevel}
                      </span>
                      <span>{isId ? c.nameId : c.nameEn}</span>
                    </button>
                  );
                })}
              </div>

              <p
                id="search-status"
                role="status"
                aria-live="polite"
                className="text-xs text-slate-500 min-h-4"
              >
                {searching
                  ? isId
                    ? "Memeriksa profil keamanan…"
                    : "Checking safety profile…"
                  : searchSource === "postgresql" || searchSource === "demo-seed"
                    ? isId
                      ? `Menampilkan profil keamanan terbaru untuk ${activeCountry.nameId}.`
                      : `Showing latest safety profile for ${activeCountry.nameEn}.`
                    : searchSource === "local-fallback"
                      ? isId
                        ? "Menampilkan profil keamanan luring."
                        : "Showing offline safety profile."
                      : ""}
              </p>

              {invalidQuery && (
                <div className="rounded-2xl ring-1 ring-amber-400/70 border-l-4 border-l-amber-500 bg-amber-50/60 p-4 space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold tracking-tight text-slate-900">
                      We couldn&apos;t find &ldquo;{invalidQuery}&rdquo; in our
                      covered destinations
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      SENTINEL currently provides verified KBRI advisories for{" "}
                      {countries.length} priority destinations for Indonesian
                      travelers. Try resetting your search or pick one of the
                      covered countries below.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery("");
                        setInvalidQuery(null);
                        setSearchSource(null);
                        setRiskFilter("ALL");
                        handleSelectCountry(countries[0]);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#021B43] hover:bg-[#032863] text-white text-xs font-semibold px-3.5 py-2 transition-colors"
                    >
                      <RotateCcw className="size-3.5" /> Reset Search
                    </button>
                    {countries.slice(0, 5).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSearchQuery(c.nameEn);
                          setSearchSource(null);
                          handleSelectCountry(c);
                        }}
                        className="rounded-xl bg-white/85 hover:bg-teal-50 hover:text-[#00968A] text-slate-700 ring-1 ring-slate-200/80 text-xs font-medium px-3 py-2 transition-colors"
                      >
                        {c.nameEn}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>
            </section>

            {/* Interactive Regional Risk Map */}
        <section id="map-section" className="sentinel-no-print sentinel-glass rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <Globe className="size-5 text-[#00968A]" />{" "}
                {isId
                  ? "Peta Risiko Regional Interaktif"
                  : "Interactive Regional Risk Map"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isId
                  ? "Arahkan kursor ke penanda untuk melihat pratinjau destinasi atau klik untuk memeriksa buletin KBRI lengkap."
                  : "Hover over any marker to preview destination imagery or click to inspect full KBRI advisories."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <button
                type="button"
                onClick={resetWorldView}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#021B43] text-white hover:bg-[#032863] transition-colors shadow-xs"
              >
                <Compass className="size-3.5" /> {t.platform.resetView}
              </button>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-teal-50/90 text-teal-950 ring-1 ring-teal-600/25">
                <span className="text-teal-600 text-[10px]">●</span>
                <span className="font-mono text-[11px] font-semibold">L1</span>
                {isId ? "Risiko Rendah" : "Low Risk"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-yellow-50/90 text-yellow-950 ring-1 ring-yellow-500/35">
                <span className="text-yellow-600 text-[10px]">■</span>
                <span className="font-mono text-[11px] font-semibold">L2</span>
                {isId ? "Waspada" : "Caution"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-orange-50/90 text-orange-950 ring-1 ring-orange-600/30">
                <span className="text-orange-600 text-[10px]">▲</span>
                <span className="font-mono text-[11px] font-semibold">L3</span>
                {isId ? "Waspada Tinggi" : "High Caution"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-50/90 text-rose-950 ring-1 ring-rose-600/25">
                <span className="text-rose-600 text-[10px]">◆</span>
                <span className="font-mono text-[11px] font-semibold">L4</span>
                {isId ? "Kritis" : "Critical"}
              </span>
              <button
                type="button"
                aria-expanded={mapRiskGuideOpen}
                aria-controls="map-risk-guide"
                onClick={() => setMapRiskGuideOpen((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 text-slate-600 hover:text-[#00968A] ring-1 ring-slate-200/80 transition-colors"
              >
                <Info className="size-3.5" />
                <span>{isId ? "Apa arti L1–L4?" : "What do L1–L4 mean?"}</span>
              </button>
            </div>
          </div>

          {mapRiskGuideOpen && (
            <div
              id="map-risk-guide"
              role="region"
              aria-label={t.risk.guideTitle}
              className="rounded-2xl bg-white/85 backdrop-blur-md p-3.5 ring-1 ring-slate-200/80 text-xs text-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
            >
              <div>
                <span className="font-mono font-semibold text-teal-700">
                  ● L1 —
                </span>{" "}
                {t.risk.guideL1}
              </div>
              <div>
                <span className="font-mono font-semibold text-yellow-700">
                  ■ L2 —
                </span>{" "}
                {t.risk.guideL2}
              </div>
              <div>
                <span className="font-mono font-semibold text-orange-700">
                  ▲ L3 —
                </span>{" "}
                {t.risk.guideL3}
              </div>
              <div>
                <span className="font-mono font-semibold text-rose-700">
                  ◆ L4 —
                </span>{" "}
                {t.risk.guideL4}
              </div>
            </div>
          )}

          <div className="relative h-[450px] w-full rounded-2xl overflow-hidden ring-1 ring-slate-900/10 shadow-lg bg-[#020817]">
            {/* Floating Glass Telemetry Overlay */}
            <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-2.5 rounded-2xl bg-[#021B43]/75 backdrop-blur-md px-3.5 py-2 text-xs text-white border border-white/15 shadow-lg">
              <span className="font-mono text-[11px] font-semibold text-teal-300">
                {activeTheme.glyph} {activeTheme.code}
              </span>
              <span className="font-semibold">
                {isId ? activeCountry.nameId : activeCountry.nameEn}
              </span>
              <span className="hidden sm:inline font-mono text-[10px] text-slate-300">
                {activeCountry.lat.toFixed(2)}°, {activeCountry.lng.toFixed(2)}°
              </span>
            </div>
            {/* Globe / 2D, Reset North & Zoom Controls */}
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setMapProjection((prev) => (prev === "globe" ? "mercator" : "globe"))
                }
                aria-label={
                  mapProjection === "globe"
                    ? isId
                      ? "Ubah ke peta datar 2D"
                      : "Switch to 2D flat map"
                    : isId
                      ? "Ubah ke bola dunia 3D"
                      : "Switch to 3D globe"
                }
                title={
                  mapProjection === "globe"
                    ? isId
                      ? "Peta datar 2D"
                      : "2D flat map"
                    : isId
                      ? "Bola dunia 3D"
                      : "3D globe"
                }
                className="flex h-8 items-center gap-1.5 rounded-full bg-[#021B43]/80 backdrop-blur-md px-3 text-[11px] font-semibold text-white border border-white/15 shadow-lg transition hover:bg-[#021B43] cursor-pointer"
              >
                <Globe className="size-3.5 text-teal-300" />
                <span>{mapProjection === "globe" ? "3D" : "2D"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const map = mapRef.current;
                  if (map) {
                    const currentBearing = Math.abs(map.getBearing());
                    const currentPitch = Math.abs(map.getPitch());
                    const currentCenter = map.getCenter();
                    if (
                      mapProjection === "globe" &&
                      currentBearing < 0.5 &&
                      currentPitch < 0.5 &&
                      Math.abs(currentCenter.lat) > 5
                    ) {
                      map.easeTo({
                        center: [currentCenter.lng, 0],
                        bearing: 0,
                        pitch: 0,
                        duration: 600,
                      });
                    } else {
                      map.easeTo({ bearing: 0, pitch: 0, duration: 600 });
                    }
                  }
                  setViewport((prev) => ({ ...prev, bearing: 0, pitch: 0 }));
                }}
                aria-label={isId ? "Reset arah utara" : "Reset north orientation"}
                title={isId ? "Reset arah utara" : "Reset north"}
                className="flex size-8 items-center justify-center rounded-full bg-[#021B43]/80 backdrop-blur-md text-white border border-white/15 shadow-lg transition hover:bg-[#021B43] cursor-pointer"
              >
                <Compass
                  className="size-3.5 text-teal-300 transition-transform duration-200"
                  style={{ transform: `rotate(${-viewport.bearing}deg)` }}
                />
              </button>
              <button
                type="button"
                onClick={() => mapRef.current?.zoomOut({ duration: 250 })}
                aria-label={isId ? "Perkecil peta" : "Zoom out"}
                title={isId ? "Perkecil" : "Zoom out"}
                className="flex size-8 items-center justify-center rounded-full bg-[#021B43]/80 backdrop-blur-md text-white border border-white/15 shadow-lg transition hover:bg-[#021B43] cursor-pointer"
              >
                <Minus className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => mapRef.current?.zoomIn({ duration: 250 })}
                aria-label={isId ? "Perbesar peta" : "Zoom in"}
                title={isId ? "Perbesar" : "Zoom in"}
                className="flex size-8 items-center justify-center rounded-full bg-[#021B43]/80 backdrop-blur-md text-white border border-white/15 shadow-lg transition hover:bg-[#021B43] cursor-pointer"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
            <Map
              ref={mapRef}
              theme="dark"
              projection={mapProjection}
              spaceBackdrop
              viewport={viewport}
              onViewportChange={setViewport}
            >
              <RiskClusterLayer
                countries={countries}
                selectedId={selectedId}
                hasInvalidQuery={Boolean(invalidQuery)}
                isId={isId}
                onSelectCountry={handleSelectCountry}
              />
            </Map>
          </div>
        </section>

        {/* Normal Flow: shown only when a valid destination is selected.
            The "couldn't find" alert now renders directly inside the
            search card above, right under the search bar. */}
        {!invalidQuery && (
          <section className="space-y-6">
            {/* Dynamic Risk Banner */}
            <div
              className={`sentinel-no-print rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 ${activeTheme.bannerBg}`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`p-3.5 rounded-2xl shrink-0 ${activeTheme.iconWrap}`}
                >
                  <ActiveIcon className="size-6" />
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full ${activeTheme.badgeBg}`}
                    >
                      {activeTheme.glyph} [{activeTheme.code}] {activeTheme.badge}
                    </span>
                    <span
                      className={`text-xs font-semibold uppercase tracking-wider ${activeTheme.subText}`}
                    >
                      {activeTheme.sub}
                    </span>
                    <span className="font-mono text-[11px] text-slate-600 inline-flex items-center gap-1.5">
                      <span>• ISO: {activeCountry.iso}</span>
                      <span>•</span>
                      <Clock className="size-3 text-[#00968A]" />
                      <span>
                        {t.platform.lastUpdated}: {formatUpdatedLabel(activeCountry.lastUpdated)}
                      </span>
                    </span>
                    <span className="relative inline-flex items-center gap-1">
                      <span
                        className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full ring-1 ${
                          activeCountry.feedStatus === "live"
                            ? "bg-emerald-50 text-emerald-800 ring-emerald-600/25"
                            : activeCountry.feedStatus === "cached"
                              ? "bg-sky-50 text-sky-800 ring-sky-600/25"
                              : "bg-white/70 text-slate-600 ring-slate-300/80"
                        }`}
                      >
                        {activeCountry.feedStatus === "live"
                          ? isId
                            ? "API Risiko Langsung"
                            : "Live Risk API"
                          : activeCountry.feedStatus === "cached"
                            ? isId
                              ? "Feed API Ter-cache"
                              : "Cached API Feed"
                            : isId
                              ? "Data Terkurasi"
                              : "Curated Seed"}
                      </span>
                      <button
                        type="button"
                        aria-expanded={feedGuideOpen}
                        aria-controls="feed-status-guide"
                        aria-label={
                          isId
                            ? "Penjelasan status feed langsung dan cache"
                            : "Explain live vs cached feed status"
                        }
                        title={
                          isId
                            ? "Apa arti Live vs Cached Feed?"
                            : "What does Live vs Cached Feed mean?"
                        }
                        onClick={() => setFeedGuideOpen((v) => !v)}
                        className="inline-flex size-4 items-center justify-center rounded-full bg-white/85 text-[10px] font-bold text-slate-600 ring-1 ring-slate-300/80 hover:bg-[#021B43] hover:text-white hover:ring-[#021B43] transition-colors cursor-pointer"
                      >
                        ?
                      </button>
                      {feedGuideOpen && (
                        <div
                          id="feed-status-guide"
                          role="region"
                          aria-label={
                            isId ? "Status Sinkronisasi Feed" : "Feed Sync Status Guide"
                          }
                          className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 z-40 w-[min(20rem,calc(100vw-3rem))] rounded-2xl bg-white/95 backdrop-blur-xl p-3.5 pr-7 shadow-xl ring-1 ring-slate-200/90 text-xs text-slate-700 space-y-1.5"
                        >
                          <button
                            type="button"
                            onClick={() => setFeedGuideOpen(false)}
                            aria-label={isId ? "Tutup" : "Close"}
                            className="absolute top-2.5 right-2.5 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                          >
                            <X className="size-3.5" />
                          </button>
                          <p className="leading-snug">
                            <strong className="text-emerald-800">
                              {isId ? "API Risiko Langsung" : "Live Risk API"}:
                            </strong>{" "}
                            {isId
                              ? "Baru diambil dari API resmi pemerintah dan bencana multilateral."
                              : "Freshly fetched from official government and multilateral hazard APIs."}
                          </p>
                          <p className="leading-snug">
                            <strong className="text-sky-800">
                              {isId ? "Feed API Ter-cache" : "Cached API Feed"}:
                            </strong>{" "}
                            {isId
                              ? "Tetap data API langsung, disimpan sementara 1 jam agar cepat dan hemat kuota."
                              : "Still live API data, cached for 1 hour for speed and rate limits."}
                          </p>
                          <p className="leading-snug">
                            <strong className="text-slate-700">
                              {isId ? "Data Terkurasi" : "Curated Seed"}:
                            </strong>{" "}
                            {isId
                              ? "Data dasar saat feed langsung tidak tersedia atau belum cocok."
                              : "Baseline data when live feeds are unavailable or have no match."}
                          </p>
                        </div>
                      )}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-slate-900">
                    {isId ? activeCountry.nameId : activeCountry.nameEn} (
                    {isId ? activeCountry.nameEn : activeCountry.nameId}) —{" "}
                    <span className="font-medium text-slate-600">
                      {isId ? "Ibu Kota" : "Capital"}: {activeCountry.capital}
                    </span>
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">
                    {(isId && DESTINATION_TRANSLATIONS_ID[activeCountry.id]?.summary) ||
                      activeCountry.summary}
                  </p>
                  {(activeCountry.metricBreakdown && activeCountry.metricBreakdown.length > 0) ||
                  activeCountry.riskRationale ? (
                    <div className="pt-1.5 space-y-1.5">
                      {activeCountry.metricBreakdown &&
                        activeCountry.metricBreakdown.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {activeCountry.metricBreakdown.map((metric, idx) => (
                              <a
                                key={`${metric.provider}-${idx}`}
                                href={metric.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-full bg-white/80 hover:bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#021B43] ring-1 ring-slate-200/90 transition-colors"
                              >
                                <span>{metric.provider}:</span>
                                <span className="font-mono text-[#00968A]">
                                  L{metric.level}
                                </span>
                                <ExternalLink className="size-2.5 text-slate-400" />
                              </a>
                            ))}
                          </div>
                        )}
                      {activeCountry.riskRationale && (
                        <p className="text-[11px] text-slate-600 leading-snug">
                          {activeCountry.riskRationale}
                        </p>
                      )}
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {role !== "admin" && (
                  <button
                    id="save-watchlist-btn"
                    type="button"
                    onClick={() => toggleWatchlist(activeCountry.id)}
                    className="bg-white text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50 text-xs font-semibold px-4 py-2.5 rounded-xl shadow-2xs transition-colors inline-flex items-center gap-2"
                  >
                    <Bookmark className="size-4 text-teal-600" />
                    {!sessionUser
                      ? isId
                        ? "Masuk untuk Simpan"
                        : "Log in to Save"
                      : watchlist.includes(activeCountry.id)
                        ? isId
                          ? "Tersimpan di Pantau"
                          : "Saved in Watchlist"
                        : t.platform.saveToWatchlist}
                  </button>
                )}
                {activeCountry.riskLevel === 4 && (
                  <a
                    href="#kbri-card"
                    className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl inline-flex items-center gap-2 shadow-sm shadow-rose-600/20 transition-colors"
                  >
                    <PhoneCall className="size-4" />{" "}
                    {isId ? "Tautan SOS KBRI" : "SOS Embassy Link (KBRI)"}
                  </a>
                )}
              </div>
            </div>

            {/* Alerts & KBRI Contacts Grid */}
            <div id="advisories-section" className="sentinel-no-print grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Active Safety Bulletins */}
              <div className="lg:col-span-2 sentinel-glass rounded-3xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-3">
                  <h4 className="text-base font-bold tracking-tight text-slate-900">
                    {t.platform.advisoriesTitle}
                  </h4>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">
                      {activeCountry.alerts.length}{" "}
                      {isId ? "Buletin Aktif" : "Active Advisory"}
                    </span>
                    {role === "admin" && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewBulletinLevel(activeCountry.riskLevel);
                          setBulletinFormOpen((v) => !v);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#021B43] hover:bg-[#032863] text-white px-2.5 py-1 text-[11px] font-semibold transition-colors"
                      >
                        <Plus className="size-3" /> Add Bulletin
                      </button>
                    )}
                  </div>
                </div>

                {role === "admin" && bulletinFormOpen && (
                  <form
                    onSubmit={handleAddBulletin}
                    className="rounded-2xl bg-white/80 p-4 ring-1 ring-slate-200/80 space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        value={newBulletinTitle}
                        onChange={(e) => setNewBulletinTitle(e.target.value)}
                        placeholder="Bulletin title"
                        className="sm:col-span-3 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                      />
                      <select
                        value={newBulletinLevel}
                        onChange={(e) =>
                          setNewBulletinLevel(Number(e.target.value) as 1 | 2 | 3 | 4)
                        }
                        className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono"
                      >
                        <option value={1}>L1 INFO</option>
                        <option value={2}>L2 WARN</option>
                        <option value={3}>L3 HIGH</option>
                        <option value={4}>L4 CRIT</option>
                      </select>
                    </div>
                    <textarea
                      value={newBulletinDetail}
                      onChange={(e) => setNewBulletinDetail(e.target.value)}
                      placeholder="Bulletin guidance detail for WNI..."
                      rows={2}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={newBulletinSourceName}
                        onChange={(e) => setNewBulletinSourceName(e.target.value)}
                        placeholder="Source name (e.g., KBRI Tokyo)"
                        className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                      />
                      <input
                        type="url"
                        value={newBulletinSourceUrl}
                        onChange={(e) => setNewBulletinSourceUrl(e.target.value)}
                        placeholder="https://kemlu.go.id/..."
                        className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                    {bulletinError && (
                      <p role="alert" className="text-xs text-rose-600 font-medium">
                        {bulletinError}
                      </p>
                    )}
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setBulletinFormOpen(false)}
                        className="rounded-lg px-3 py-1 text-xs text-slate-600 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-[#00968A] text-white px-3 py-1 text-xs font-semibold hover:brightness-105"
                      >
                        Publish Bulletin
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-3">
                  {activeCountry.alerts.map((al) => {
                    const idAlert = isId
                      ? DESTINATION_TRANSLATIONS_ID[activeCountry.id]?.alerts[al.id]
                      : undefined;
                    return (
                      <div
                        key={al.id}
                        className="p-4 rounded-2xl bg-white/50 backdrop-blur-md ring-1 ring-white/80 border-l-4 border-l-[#00968A] space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider bg-white text-slate-800 px-2 py-0.5 rounded-md ring-1 ring-slate-200">
                            {al.severity}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-slate-500">
                              {al.date}
                            </span>
                            {role === "admin" && al.alertId && al.alertId < 9000 && (
                              <button
                                type="button"
                                onClick={() => handleDeleteBulletin(al)}
                                aria-label={`Deactivate ${al.title}`}
                                className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="font-bold text-sm text-slate-900">
                          {idAlert?.title ?? al.title}
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {idAlert?.detail ?? al.detail}
                        </p>
                        {(al.sourceUrl || al.verifiedAt) && (
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                            {al.sourceUrl ? (
                              <a
                                href={al.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-[#00968A] hover:underline"
                              >
                                <span>
                                  {al.sourceName ||
                                    (isId ? "Verifikasi Sumber" : "Verify Source")}
                                </span>
                                <ExternalLink className="size-3" />
                              </a>
                            ) : (
                              <span />
                            )}
                            {al.verifiedAt && (
                              <span className="font-mono text-[10px] text-slate-500">
                                {isId ? "Terverifikasi" : "Verified"}:{" "}
                                {al.verifiedAt.slice(0, 10)}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Diplomatic Protection (KBRI) Card */}
              <div
                id="kbri-card"
                className="sentinel-glass rounded-3xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg ring-1 ring-teal-600/20">
                      {isId
                        ? "Perlindungan Diplomatik (WNI)"
                        : "Diplomatic Protection (WNI)"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {role === "admin" && (
                        <button
                          type="button"
                          onClick={() => {
                            setEmbassyDraft({
                              missionName: activeCountry.embassy.missionName,
                              address: activeCountry.embassy.address,
                              hotline: activeCountry.embassy.hotline,
                              localEmergency:
                                activeCountry.embassy.localEmergency,
                              email: activeCountry.embassy.email,
                              sourceUrl: activeCountry.embassy.sourceUrl ?? "",
                            });
                            setEmbassyFormOpen((v) => !v);
                          }}
                          className="rounded-lg bg-slate-100 hover:bg-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-700"
                        >
                          {embassyFormOpen ? "Close" : "Verify / Edit"}
                        </button>
                      )}
                      <div className="p-2 rounded-lg bg-teal-50 text-teal-700">
                        <Building2 className="size-4" />
                      </div>
                    </div>
                  </div>
                  {role === "admin" && embassyFormOpen ? (
                    <form onSubmit={handleSaveEmbassy} className="space-y-2 text-xs">
                      <input
                        type="text"
                        value={embassyDraft.missionName}
                        onChange={(e) =>
                          setEmbassyDraft((d) => ({
                            ...d,
                            missionName: e.target.value,
                          }))
                        }
                        placeholder="Mission name"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                      />
                      <input
                        type="text"
                        value={embassyDraft.address}
                        onChange={(e) =>
                          setEmbassyDraft((d) => ({ ...d, address: e.target.value }))
                        }
                        placeholder="Mission address"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                      />
                      <input
                        type="text"
                        value={embassyDraft.hotline}
                        onChange={(e) =>
                          setEmbassyDraft((d) => ({ ...d, hotline: e.target.value }))
                        }
                        placeholder="Hotline"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                      />
                      <input
                        type="text"
                        value={embassyDraft.localEmergency}
                        onChange={(e) =>
                          setEmbassyDraft((d) => ({
                            ...d,
                            localEmergency: e.target.value,
                          }))
                        }
                        placeholder="Local emergency numbers"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                      />
                      <input
                        type="email"
                        value={embassyDraft.email}
                        onChange={(e) =>
                          setEmbassyDraft((d) => ({ ...d, email: e.target.value }))
                        }
                        placeholder="Consular email"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                      />
                      <input
                        type="url"
                        value={embassyDraft.sourceUrl}
                        onChange={(e) =>
                          setEmbassyDraft((d) => ({
                            ...d,
                            sourceUrl: e.target.value,
                          }))
                        }
                        placeholder="Official Kemlu portal URL"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                      />
                      {embassyError && (
                        <p role="alert" className="text-rose-600 font-medium">
                          {embassyError}
                        </p>
                      )}
                      <button
                        type="submit"
                        className="w-full rounded-lg bg-[#00968A] text-white py-1.5 font-semibold"
                      >
                        Save &amp; Stamp Verification
                      </button>
                    </form>
                  ) : (
                    <div>
                      <p className="font-bold text-sm text-slate-900">
                        {localizedEmbassy.missionName}
                      </p>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {localizedEmbassy.address}
                      </p>
                    </div>
                  )}
                </div>

                <div className="p-3.5 bg-white/50 backdrop-blur-md rounded-2xl ring-1 ring-white/80 font-mono text-xs space-y-1.5">
                  <p className="font-semibold text-slate-900">
                    Hotline: {localizedEmbassy.hotline}
                  </p>
                  <p className="text-slate-600">
                    {localizedEmbassy.localEmergency}
                  </p>
                  <p className="text-teal-700 font-medium break-all">
                    {localizedEmbassy.email}
                  </p>
                  {(activeCountry.embassy.sourceUrl ||
                    activeCountry.embassy.verifiedAt) && (
                    <div className="pt-1.5 mt-1.5 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-1 font-sans text-[11px]">
                      {activeCountry.embassy.sourceUrl && (
                        <a
                          href={activeCountry.embassy.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#00968A] hover:underline"
                        >
                          <span>{isId ? "Portal Resmi KBRI" : "Official Mission"}</span>
                          <ExternalLink className="size-3" />
                        </a>
                      )}
                      {activeCountry.embassy.verifiedAt && (
                        <span className="font-mono text-[10px] text-slate-500">
                          {isId ? "Terverifikasi" : "Verified"}:{" "}
                          {activeCountry.embassy.verifiedAt.slice(0, 10)}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <p className="font-sans text-[11px] leading-relaxed text-slate-600">
                  {(localizedEmbassy.hotline.includes("[DEMO]") ||
                    localizedEmbassy.address.includes("[DEMO]") ||
                    localizedEmbassy.email.includes("[DEMO]") ||
                    searchSource === "demo-seed") && (
                    <span className="font-semibold text-amber-800">
                      {t.disclaimer.demoContactWarning}{" "}
                    </span>
                  )}
                  {t.disclaimer.kbriWarning}
                </p>
              </div>
            </div>

            {/* Clickable Verification Sources (Automated Official Feeds + Admin Curated) */}
            <div className="sentinel-no-print sentinel-glass rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-3">
                <div>
                  <h4 className="text-base font-bold tracking-tight text-slate-900">
                    {isId
                      ? "Sumber Verifikasi Resmi"
                      : "Official Verification Sources"}
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {isId
                      ? "Klik sumber di bawah untuk memverifikasi imbauan perjalanan langsung dari portal resmi pemerintah dan diplomatik."
                      : "Click any source below to verify travel advisories directly from government and diplomatic portals."}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {t.disclaimer.sourcesNote}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-slate-600 inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-[#00968A]" />
                  {lastSyncedAt
                    ? `${isId ? "Disinkronkan" : "Synced"}: ${formatUpdatedLabel(lastSyncedAt)}`
                    : `${t.platform.lastUpdated}: ${formatUpdatedLabel(activeCountry.lastUpdated)}`}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {(activeCountry.sources && activeCountry.sources.length > 0
                  ? activeCountry.sources
                  : [
                      {
                        id: `kemlu-fallback-${activeCountry.id}`,
                        name: "Kemlu RI — Peduli WNI Portal",
                        url: "https://peduliwni.kemlu.go.id/",
                        origin: "AUTOMATED" as const,
                        publishedAt: activeCountry.lastUpdated,
                        fetchedAt: activeCountry.lastUpdated,
                      },
                    ]
                ).map((src) => (
                  <div
                    key={src.id}
                    className="flex items-start justify-between gap-2 rounded-2xl bg-white/55 backdrop-blur-md p-3.5 ring-1 ring-white/80 hover:bg-white/80 transition-all"
                  >
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-w-0 flex-1 group space-y-1"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[#021B43] group-hover:text-[#00968A] truncate transition-colors">
                          {src.name}
                        </span>
                        <ExternalLink className="size-3.5 text-[#00968A] shrink-0" />
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {src.url}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ring-1 ${
                            src.origin === "ADMIN"
                              ? "bg-teal-50 text-teal-800 ring-teal-600/20"
                              : "bg-slate-100/90 text-slate-700 ring-slate-300/70"
                          }`}
                        >
                          {src.origin === "ADMIN"
                            ? isId
                              ? "Terverifikasi Admin"
                              : "Admin Verified"
                            : isId
                              ? "Feed Otomatis"
                              : "Automated Feed"}
                        </span>
                        {src.scope && (
                          <span className="font-mono text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-white text-[#021B43] ring-1 ring-slate-200">
                            {src.scope.replace("_", " ")}
                          </span>
                        )}
                        {src.httpStatus && (
                          <span className="font-mono text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20">
                            HTTP {src.httpStatus}
                          </span>
                        )}
                        {src.publishedAt && (
                          <span className="text-[10px] text-slate-500">
                            {formatUpdatedLabel(src.publishedAt)}
                          </span>
                        )}
                      </div>
                      {src.summary && (
                        <p className="text-[11px] text-slate-600 line-clamp-2 pt-0.5">
                          {src.summary}
                        </p>
                      )}
                    </a>
                    {role === "admin" && src.origin === "ADMIN" && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSource(src.id)}
                        aria-label={`Remove ${src.name}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {role === "admin" && (
                <form
                  onSubmit={handleAddSource}
                  className="pt-3 border-t border-slate-200/60 flex flex-col sm:flex-row gap-2"
                >
                  <select
                    value={newSourceScope}
                    onChange={(e) => setNewSourceScope(e.target.value as SourceScope)}
                    aria-label="Source verification scope"
                    className="sm:w-36 rounded-xl border border-white/80 bg-white/75 px-2.5 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#00968A]"
                  >
                    <option value="GENERAL">GENERAL</option>
                    <option value="RISK_LEVEL">RISK LEVEL</option>
                    <option value="BULLETIN">BULLETIN</option>
                    <option value="CONSULAR">CONSULAR</option>
                    <option value="DOCUMENTS">DOCUMENTS</option>
                  </select>
                  <input
                    type="text"
                    value={newSourceName}
                    onChange={(e) => setNewSourceName(e.target.value)}
                    placeholder="Source title (e.g., KBRI Tokyo Notice)"
                    className="sm:w-56 rounded-xl border border-white/80 bg-white/65 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-[#00968A]"
                  />
                  <input
                    type="url"
                    value={newSourceUrl}
                    onChange={(e) => setNewSourceUrl(e.target.value)}
                    placeholder="https://kemlu.go.id/..."
                    className="flex-1 rounded-xl border border-white/80 bg-white/65 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-[#00968A]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#021B43] hover:bg-[#032863] text-white px-3.5 py-2 text-xs font-semibold transition-colors"
                  >
                    <Plus className="size-3.5" /> Add Source
                  </button>
                </form>
              )}
              {sourceError && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {sourceError}
                </p>
              )}
            </div>

            <DocumentChecklist
              countryIsoOrId={activeCountry.id}
              countryName={activeCountry.nameEn}
              countryNameId={activeCountry.nameId}
              riskLevel={activeCountry.riskLevel}
              embassy={activeCountry.embassy}
              documents={
                activeCountry.requiredDocuments ??
                getRequiredDocumentsForCountry(
                  activeCountry.id || activeCountry.iso || activeCountry.nameEn,
                  activeCountry.riskLevel,
                )
              }
              footerSlot={
                role === "admin" ? (
                  <div className="mt-4 pt-4 border-t border-slate-200/70 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#021B43]">
                        Admin: Manage Required Documents
                      </span>
                      <button
                        type="button"
                        onClick={() => setDocFormOpen((v) => !v)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#021B43] text-white px-2.5 py-1 text-[11px] font-semibold"
                      >
                        <Plus className="size-3" />{" "}
                        {docFormOpen ? "Close" : "Add / Verify Document"}
                      </button>
                    </div>
                    {docFormOpen && (
                      <form
                        onSubmit={handleAddDocument}
                        className="rounded-2xl bg-white/80 p-3.5 ring-1 ring-slate-200/80 space-y-2 text-xs"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={newDocLabel}
                            onChange={(e) => setNewDocLabel(e.target.value)}
                            placeholder="Document requirement label"
                            className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                          />
                          <select
                            value={newDocCategory}
                            onChange={(e) =>
                              setNewDocCategory(
                                e.target.value as RequiredDocumentItem["category"],
                              )
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                          >
                            <option value="Visa & Permit">Visa &amp; Permit</option>
                            <option value="Identity">Identity</option>
                            <option value="Health & Insurance">Health &amp; Insurance</option>
                            <option value="Diplomatic & Travel">Diplomatic &amp; Travel</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="url"
                            value={newDocSourceUrl}
                            onChange={(e) => setNewDocSourceUrl(e.target.value)}
                            placeholder="Official rule URL (https://...)"
                            className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                          />
                          <select
                            value={newDocMinRisk}
                            onChange={(e) =>
                              setNewDocMinRisk(Number(e.target.value) as 1 | 2 | 3 | 4)
                            }
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono"
                          >
                            <option value={1}>All Levels (L1+)</option>
                            <option value={2}>Elevated (L2+)</option>
                            <option value={3}>High Caution (L3+)</option>
                            <option value={4}>Critical Only (L4)</option>
                          </select>
                        </div>
                        <input
                          type="text"
                          value={newDocNote}
                          onChange={(e) => setNewDocNote(e.target.value)}
                          placeholder="Guidance note for WNI travelers"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5"
                        />
                        {docError && (
                          <p role="alert" className="text-rose-600 font-medium">
                            {docError}
                          </p>
                        )}
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            className="rounded-lg bg-[#00968A] text-white px-3 py-1.5 font-semibold"
                          >
                            Save Document Requirement
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                ) : undefined
              }
            />
          </section>
        )}

        {/* Methodology & Data Verification Transparency Section */}
        <section
          id="methodology-section"
          aria-label={
            isId
              ? "Metodologi Sumber Data dan Penentuan Tingkat Risiko"
              : "Data Sourcing and Risk Level Methodology"
          }
          className="sentinel-no-print sentinel-glass rounded-3xl p-6 sm:p-7 space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/60 pb-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-800 ring-1 ring-teal-600/20">
                <ShieldCheck className="size-3" />
                {isId ? "Transparansi & Verifikasi" : "Transparency & Verification"}
              </span>
              <h3 className="text-base sm:text-lg font-bold tracking-tight text-[#021B43]">
                {isId
                  ? "Dari mana kami mengambil informasi?"
                  : "Where do we source our information?"}
              </h3>
              <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
                {isId
                  ? "Kami menjaga sumber kami tetap terbuka dan dapat ditelusuri agar Anda dapat memverifikasi setiap imbauan secara langsung."
                  : "We keep our sources as open and traceable as possible so you can verify every advisory directly."}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Left: Main Sources */}
            <div className="rounded-2xl bg-white/55 backdrop-blur-md p-4 sm:p-5 ring-1 ring-white/80 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#021B43]">
                {isId ? "Sumber Utama Kami" : "Our Main Sources"}
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-700">
                <li className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-semibold text-slate-900">
                        U.S. Department of State
                      </p>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200">
                        {isId ? "Pemerintah" : "Government"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      {isId
                        ? "Imbauan Level 1–4 dan ringkasan kondisi keamanan global."
                        : "Level 1–4 consular advisories and country safety summaries."}
                    </p>
                  </div>
                  <a
                    href="https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00968A] hover:underline shrink-0"
                  >
                    travel.state.gov <ExternalLink className="size-3" />
                  </a>
                </li>
                <li className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-semibold text-slate-900">
                        UK FCDO
                      </p>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200">
                        {isId ? "Pemerintah" : "Government"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      {isId
                        ? "Status pembatasan wilayah dan peringatan perjalanan nasional."
                        : "Regional and nationwide travel restriction statuses."}
                    </p>
                  </div>
                  <a
                    href="https://www.gov.uk/foreign-travel-advice"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00968A] hover:underline shrink-0"
                  >
                    gov.uk <ExternalLink className="size-3" />
                  </a>
                </li>
                <li className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-semibold text-slate-900">
                        Government of Canada
                      </p>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 ring-1 ring-slate-200">
                        {isId ? "Pemerintah" : "Government"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      {isId
                        ? "Indeks risiko Global Affairs Canada (4 tingkat kewaspadaan)."
                        : "Global Affairs Canada 4-tier travel advisory index."}
                    </p>
                  </div>
                  <a
                    href="https://travel.gc.ca/travelling/advisories"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00968A] hover:underline shrink-0"
                  >
                    travel.gc.ca <ExternalLink className="size-3" />
                  </a>
                </li>
                <li className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-semibold text-slate-900">
                        GDACS (UN / European Commission)
                      </p>
                      <span className="rounded-md bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800 ring-1 ring-sky-200">
                        Multilateral
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      {isId
                        ? "Peringatan bencana alam aktif (Oranye dan Merah)."
                        : "Real-time Orange and Red natural disaster alerts."}
                    </p>
                  </div>
                  <a
                    href="https://www.gdacs.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00968A] hover:underline shrink-0"
                  >
                    gdacs.org <ExternalLink className="size-3" />
                  </a>
                </li>
                <li className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-semibold text-slate-900">
                        Kemlu RI — Peduli WNI &amp; KBRI/KJRI
                      </p>
                      <span className="rounded-md bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-800 ring-1 ring-teal-200">
                        {isId ? "Pemerintah / Konsuler" : "Government / Consular"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      {isId
                        ? "Kontak darurat perwakilan RI, protokol Lapor Diri, dan penyesuaian khusus WNI."
                        : "Accredited KBRI/KJRI hotlines, Lapor Diri rules, and WNI-specific overrides."}
                    </p>
                  </div>
                  <a
                    href="https://peduliwni.kemlu.go.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00968A] hover:underline shrink-0"
                  >
                    peduliwni.kemlu.go.id <ExternalLink className="size-3" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Right: Risk Levels */}
            <div className="rounded-2xl bg-white/55 backdrop-blur-md p-4 sm:p-5 ring-1 ring-white/80 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#021B43]">
                {isId ? "Tingkat Risiko" : "Risk Levels"}
              </h4>
              <div className="space-y-2 text-xs">
                <div className="rounded-xl bg-teal-50/90 px-3 py-2 ring-1 ring-teal-600/20 text-teal-950">
                  <span className="font-mono font-bold">● L1 {isId ? "Risiko Rendah" : "Low Risk"}</span>
                  <span className="text-teal-900/90">
                    {" "}— {isId ? "Terapkan kewaspadaan normal." : "Exercise normal precautions."}
                  </span>
                </div>
                <div className="rounded-xl bg-yellow-50/90 px-3 py-2 ring-1 ring-yellow-500/30 text-yellow-950">
                  <span className="font-mono font-bold">■ L2 {isId ? "Waspada" : "Caution"}</span>
                  <span className="text-yellow-950/90">
                    {" "}— {isId ? "Tingkatkan kehati-hatian; asuransi perjalanan wajib." : "Exercise increased caution; travel insurance mandatory."}
                  </span>
                </div>
                <div className="rounded-xl bg-orange-50/90 px-3 py-2 ring-1 ring-orange-600/25 text-orange-950">
                  <span className="font-mono font-bold">▲ L3 {isId ? "Waspada Tinggi" : "High Caution"}</span>
                  <span className="text-orange-950/90">
                    {" "}— {isId ? "Pertimbangkan ulang perjalanan; wajib Lapor Diri." : "Reconsider non-essential travel; Lapor Diri required."}
                  </span>
                </div>
                <div className="rounded-xl bg-rose-50/90 px-3 py-2 ring-1 ring-rose-600/20 text-rose-950">
                  <span className="font-mono font-bold">◆ L4 {isId ? "Kritis" : "Critical"}</span>
                  <span className="text-rose-950/90">
                    {" "}— {isId ? "Jangan bepergian; disarankan koordinasi segera dengan KBRI." : "Do not travel; immediate coordination with KBRI is advised."}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed pt-0.5">
                {isId
                  ? "Level ditetapkan berdasarkan tingkat bahaya tertinggi dari seluruh sumber aktif, atau penyesuaian terverifikasi admin/Kemlu RI."
                  : "Levels are set using the highest severity across live sources, or an admin-verified Kemlu RI override."}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white/60 backdrop-blur-md px-4 py-3.5 ring-1 ring-white/80 text-xs space-y-0.5">
            <p className="font-bold text-[#021B43]">
              {isId ? "Perlu menghubungi kami?" : "Do you need to reach us?"}
            </p>
            <p className="text-[11px] text-slate-600">
              {isId
                ? "Untuk melaporkan informasi yang sudah usang, permintaan verifikasi sumber, dan lainnya, hubungi kami melalui email "
                : "For reporting outdated advisories, source verification requests, and others, contact us via email "}
              <a
                href="mailto:support@sentinel.world"
                className="font-mono font-semibold text-[#00968A] hover:underline select-all"
              >
                support@sentinel.world
              </a>
              .
            </p>
          </div>

          <footer className="rounded-2xl bg-white/55 backdrop-blur-md px-4 py-3.5 ring-1 ring-slate-200/80 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-0.5">
              <p className="font-bold text-[#021B43] inline-flex items-center gap-1.5">
                <Info className="size-3.5 text-[#00968A] shrink-0" />
                <span>{t.disclaimer.footerTitle}</span>
              </p>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {t.disclaimer.footerSummary}
              </p>
            </div>
            <button
              id="open-disclaimer-btn"
              type="button"
              onClick={() => setDisclaimerOpen(true)}
              className="self-start sm:self-center shrink-0 rounded-xl bg-white hover:bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-[#021B43] ring-1 ring-slate-200/90 shadow-2xs transition-colors"
            >
              {t.disclaimer.readFull}
            </button>
          </footer>
        </section>
      </main>

      {/* Non-Disruptive Floating Watchlist Sidebar (Overlay, zero widget reflow) */}
      {watchlistOpen && (
        <div
          className="sentinel-no-print fixed inset-0 z-50 flex justify-end bg-[#021B43]/20 backdrop-blur-[2px] animate-in fade-in duration-150"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setWatchlistOpen(false);
          }}
        >
          <aside
            aria-label={t.platform.watchlistTitle}
            className="w-full max-w-sm h-full bg-[#f7f4ec]/95 backdrop-blur-2xl border-l border-white/80 shadow-2xl p-5 flex flex-col animate-in slide-in-from-right-6 duration-200"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/70">
              <div className="flex items-center gap-2 min-w-0">
                <Bookmark className="size-4 text-[#00968A] shrink-0" />
                <h2 className="text-sm font-bold tracking-tight text-slate-900 truncate">
                  {t.platform.watchlistTitle}
                </h2>
                <span className="font-mono text-[11px] font-semibold bg-white text-slate-700 px-2 py-0.5 rounded-full ring-1 ring-slate-200/80 shrink-0">
                  {canUseWatchlist ? watchlist.length : 0}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setWatchlistOpen(false)}
                aria-label={isId ? "Tutup Daftar Pantau" : "Close Watchlist"}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-slate-900 transition-colors shrink-0"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-2.5 pr-1">
              {!canUseWatchlist ? (
                <div className="text-xs text-slate-700 bg-white/60 border border-dashed border-slate-300/80 rounded-2xl p-4 space-y-2.5">
                  <p className="leading-relaxed">
                    {sessionUser
                      ? isId
                        ? "Daftar Pantau adalah fitur Pelancong. Administrator mengelola buletin destinasi."
                        : "The Saved Watchlist is a Traveler feature. Administrators manage destination advisories instead."
                      : t.platform.watchlistSignInHint}
                  </p>
                  {!sessionUser && (
                    <button
                      id="watchlist-login-btn"
                      type="button"
                      onClick={() => {
                        setWatchlistOpen(false);
                        setLoginOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 text-[#00968A] font-semibold hover:text-teal-800 hover:underline"
                    >
                      <LogIn className="size-3.5" /> {t.auth.logIn}
                    </button>
                  )}
                </div>
              ) : watchlist.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  {t.platform.watchlistEmpty}
                </p>
              ) : (
                watchlist.map((wId) => {
                  const item = countries.find((c) => c.id === wId);
                  if (!item) return null;
                  const itemStyle = getRiskStyle(item.riskLevel);
                  const note = watchlistNotes[item.id];
                  const isEditing = editingNoteId === item.id;
                  const isActive = item.id === selectedId && !invalidQuery;
                  return (
                    <div
                      key={item.id}
                      className={`text-xs backdrop-blur-md px-3 py-2.5 rounded-2xl transition-all space-y-1.5 ${
                        isActive
                          ? "bg-white ring-2 ring-[#00968A]/45 shadow-xs"
                          : "bg-white/70 hover:bg-white ring-1 ring-slate-200/70"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectCountry(item);
                            setWatchlistOpen(false);
                          }}
                          className="font-semibold text-slate-800 text-left hover:text-[#00968A] inline-flex items-center gap-2 min-w-0"
                        >
                          <span
                            className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${itemStyle.badgeBg}`}
                          >
                            {itemStyle.glyph} L{item.riskLevel}
                          </span>
                          <span className="truncate">
                            {isId ? item.nameId : item.nameEn}{" "}
                            <span className="text-slate-400 font-normal">
                              ({isId ? item.nameEn : item.nameId})
                            </span>
                          </span>
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId(isEditing ? null : item.id);
                              setNoteDraft(note ?? "");
                            }}
                            className="text-[10px] font-semibold text-slate-500 hover:text-[#00968A] px-1.5 py-0.5 rounded-md hover:bg-teal-50 transition-colors"
                          >
                            {note
                              ? t.platform.editNote
                              : `+ ${t.platform.addNote}`}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWatchlist(item.id)}
                            className="text-slate-400 hover:text-rose-600 font-semibold px-1.5 py-0.5 rounded-md hover:bg-rose-50 transition-colors"
                            aria-label={`Remove ${item.nameEn}`}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                      {isEditing ? (
                        <div className="flex gap-1.5 pt-1">
                          <input
                            type="text"
                            value={noteDraft}
                            maxLength={255}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder={t.platform.notePlaceholder}
                            className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-800 focus:outline-none focus:border-[#00968A]"
                          />
                          <button
                            type="button"
                            onClick={() => saveWatchlistNote(item.id)}
                            className="rounded-lg bg-[#00968A] text-white px-2.5 py-1 text-[11px] font-semibold hover:brightness-105"
                          >
                            {t.platform.saveNote}
                          </button>
                        </div>
                      ) : (
                        note && (
                          <p className="text-[11px] text-slate-500 pl-1 break-words">
                            {isId ? "Catatan" : "Note"}: {note}
                          </p>
                        )
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <p className="text-[11px] text-slate-400 pt-3 border-t border-slate-200/70">
              {isId
                ? "Tersinkronisasi dengan penanda peta"
                : "Synchronized with MapLibre GL markers"}
            </p>
          </aside>
        </div>
      )}

      {/* Full Geopolitical & Travel Safety Disclaimer Modal */}
      {disclaimerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="disclaimer-modal-title"
          className="sentinel-no-print fixed inset-0 z-50 flex items-center justify-center bg-[#021B43]/35 backdrop-blur-xs p-4 animate-in fade-in duration-150"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDisclaimerOpen(false);
          }}
        >
          <div className="w-full max-w-xl max-h-[85vh] flex flex-col rounded-3xl bg-[#f7f4ec]/95 backdrop-blur-2xl border border-white/80 shadow-2xl overflow-hidden">
            <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-slate-200/70">
              <div>
                <h2
                  id="disclaimer-modal-title"
                  className="text-base font-bold tracking-tight text-[#021B43] flex items-center gap-2"
                >
                  <Info className="size-4 text-[#00968A] shrink-0" />
                  <span>{t.disclaimer.modalTitle}</span>
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {t.disclaimer.modalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDisclaimerOpen(false)}
                aria-label={t.disclaimer.close}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-slate-900 transition-colors shrink-0"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="overflow-y-auto px-6 py-4 space-y-3.5 text-xs text-slate-700 leading-relaxed">
              {t.disclaimer.sections.map((section) => (
                <div
                  key={section.heading}
                  className="rounded-2xl bg-white/70 p-3.5 ring-1 ring-slate-200/70 space-y-1"
                >
                  <h3 className="font-bold text-[#021B43]">{section.heading}</h3>
                  <p className="text-slate-600">{section.body}</p>
                </div>
              ))}
            </div>
            <div className="px-6 py-3.5 border-t border-slate-200/70 flex justify-end bg-white/40">
              <button
                type="button"
                onClick={() => setDisclaimerOpen(false)}
                className="rounded-xl bg-[#021B43] hover:bg-[#032863] text-white px-4 py-2 text-xs font-semibold transition-colors"
              >
                {t.disclaimer.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Floating Glass Navigation Dock (Continuity / HCI) */}
      <nav
        aria-label="Quick section navigation"
        className="md:hidden fixed bottom-4 inset-x-4 z-30 flex items-center justify-around rounded-2xl bg-white/80 backdrop-blur-2xl border border-white/90 shadow-[0_12px_32px_rgba(2,27,67,0.14)] ring-1 ring-slate-900/5 px-2 py-2"
      >
        <a
          href="#search-section"
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold text-slate-700 hover:text-[#00968A]"
        >
          <Search className="size-4" />
          <span>{t.platform.navSearch}</span>
        </a>
        <a
          href="#map-section"
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold text-slate-700 hover:text-[#00968A]"
        >
          <Globe className="size-4" />
          <span>{t.platform.navMap}</span>
        </a>
        <a
          href="#advisories-section"
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold text-slate-700 hover:text-[#00968A]"
        >
          <ShieldAlert className="size-4" />
          <span>{t.platform.navAlerts}</span>
        </a>
        <a
          href="#checklist-section"
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold text-slate-700 hover:text-[#00968A]"
        >
          <CheckCircle2 className="size-4" />
          <span>{t.platform.navChecklist}</span>
        </a>
      </nav>
    </div>
  );
}