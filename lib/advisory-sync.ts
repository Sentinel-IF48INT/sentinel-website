/**
 * SENTINEL — Multi-Source Live Risk Advisory Sync Service (server-only)
 *
 * Unbiased multi-source verification model:
 *   1. Automated international & hazard feeds:
 *      - U.S. State Department Consular Affairs API (cadataapi.state.gov)
 *      - Government of Canada Travel Advice (data.international.gc.ca)
 *      - UK FCDO Content API (gov.uk/api/content/foreign-travel-advice/...)
 *      - GDACS Global Disaster Alert & Coordination System (gdacs.org)
 *      with 1-hour TTL caching and graceful offline/seed fallback.
 *   2. Indonesian Primary / Admin-curated verification:
 *      - Stored in PostgreSQL (`AdvisorySource`, `Destination`, `SafetyAlert`)
 *        or `getDemoStore()` with domain-authority tiering & reachability timestamps.
 */

import { getPool } from "./db";
import { getDemoStore } from "./demo-store";
import {
  DESTINATION_CATALOG,
  type CatalogDestinationEntry,
} from "./destination-catalog";
import type { GlobalCountryEntry } from "./global-countries";
import {
  RiskCategory,
  type RiskLevel,
  type RiskMetricSignal,
} from "./models";
import {
  classifyAuthorityTier,
  type AuthorityTier,
  type SourceScope,
} from "./source-validator";

export interface VerificationSource {
  id: string;
  name: string;
  url: string;
  origin: "AUTOMATED" | "ADMIN";
  scope?: SourceScope;
  summary?: string;
  authorityTier?: AuthorityTier;
  httpStatus?: number | null;
  publishedAt?: string;
  verifiedAt?: string;
  fetchedAt: string;
}

export interface LiveBulletinItem {
  id: string;
  riskLevel: RiskLevel;
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  detail: string;
  date: string;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
  verifiedAt: string;
}

export interface LiveCountryOverlay {
  slug: string;
  riskLevel: RiskLevel;
  riskCategory: RiskCategory;
  riskRationale?: string;
  metricBreakdown: RiskMetricSignal[];
  lastUpdated: string;
  feedStatus: "live" | "cached" | "seed";
  sources: VerificationSource[];
  liveBulletins: LiveBulletinItem[];
  liveTitle?: string;
}

interface StateDeptAdvisoryItem {
  Title?: string;
  Link?: string;
  Updated?: string;
  Category?: string[];
  Summary?: string;
}

interface CanadaCountryEntry {
  "advisory-state"?: number;
  "date-published"?: { asp?: string; date?: string; gmt?: string };
  eng?: {
    name?: string;
    "advisory-text"?: string;
    "url-slug"?: string;
  };
}

interface GdacsFeature {
  properties?: {
    eventid?: number;
    country?: string;
    iso3?: string;
    alertlevel?: string;
    eventname?: string;
    name?: string;
    description?: string;
    fromdate?: string;
    url?: { report?: string };
  };
}

interface UkFcdoResponse {
  web_url?: string;
  public_updated_at?: string;
  title?: string;
  details?: {
    alert_status?: string[];
  };
}

interface AdvisoryCacheState {
  version?: number;
  overlays: Map<string, LiveCountryOverlay>;
  stateDeptItems: StateDeptAdvisoryItem[];
  canadaEntries: Record<string, CanadaCountryEntry>;
  gdacsFeatures: GdacsFeature[];
  lastSyncedAt: string | null;
  fetchedAtMs: number;
  feedStatus: "live" | "cached" | "seed";
}

const CACHE_SCHEMA_VERSION = 2;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const FETCH_TIMEOUT_MS = 8000;

/** Verified UK FCDO URL slugs for the 20 curated destinations (GBR excluded: domestic). */
const UK_GOV_SLUGS: Record<string, string> = {
  jpn: "japan",
  sgp: "singapore",
  mys: "malaysia",
  aus: "australia",
  kor: "south-korea",
  twn: "taiwan",
  hkg: "hong-kong",
  vnm: "vietnam",
  tha: "thailand",
  sau: "saudi-arabia",
  are: "united-arab-emirates",
  fra: "france",
  deu: "germany",
  usa: "usa",
  tur: "turkey",
  egy: "egypt",
  syr: "syria",
  yem: "yemen",
  sdn: "sudan",
};

/** Safe known UK FCDO overrides for Tier 2 countries whose English names differ from UK slugs. */
const UK_GLOBAL_SLUG_OVERRIDES: Record<string, string> = {
  rus: "russia",
  nld: "netherlands",
  che: "switzerland",
  nzl: "new-zealand",
  cze: "czech-republic",
  civ: "cote-d-ivoire",
  cod: "democratic-republic-of-the-congo",
  cog: "congo",
  khm: "cambodia",
  mmr: "myanmar",
  phl: "philippines",
  ind: "india",
  chn: "china",
  can: "canada",
  ita: "italy",
  esp: "spain",
  bra: "brazil",
  mex: "mexico",
  ukr: "ukraine",
  lbn: "lebanon",
  isr: "israel",
  jor: "jordan",
  qat: "qatar",
};

declare global {
  var __sentinelAdvisoryCache: AdvisoryCacheState | undefined;
}

function getCache(): AdvisoryCacheState {
  if (!globalThis.__sentinelAdvisoryCache) {
    globalThis.__sentinelAdvisoryCache = {
      version: CACHE_SCHEMA_VERSION,
      overlays: new Map(),
      stateDeptItems: [],
      canadaEntries: {},
      gdacsFeatures: [],
      lastSyncedAt: null,
      fetchedAtMs: 0,
      feedStatus: "seed",
    };
  }
  return globalThis.__sentinelAdvisoryCache;
}

export function riskLevelToCategory(level: RiskLevel): RiskCategory {
  if (level === 1) return RiskCategory.LOW;
  if (level === 4) return RiskCategory.CRITICAL;
  return RiskCategory.ELEVATED;
}

function riskLevelToSeverity(level: RiskLevel): "INFO" | "WARNING" | "CRITICAL" {
  if (level >= 4) return "CRITICAL";
  if (level >= 2) return "WARNING";
  return "INFO";
}

export function parseRiskLevelFromTitle(title: string): RiskLevel | null {
  const match = title.match(/Level\s*([1-4])/i);
  if (!match) return null;
  const num = Number(match[1]);
  if (num === 1 || num === 2 || num === 3 || num === 4) return num;
  return null;
}

export function mapCanadaStateToRiskLevel(state: number | undefined): RiskLevel | null {
  if (state === 0) return 1;
  if (state === 1) return 2;
  if (state === 2) return 3;
  if (state === 3) return 4;
  return null;
}

export function mapUkFcdoStatusToRiskLevel(alertStatus?: string[]): RiskLevel {
  if (!Array.isArray(alertStatus) || alertStatus.length === 0) return 1;
  if (alertStatus.includes("avoid_all_travel_to_whole_country")) return 4;
  if (
    alertStatus.includes("avoid_all_but_essential_travel_to_whole_country") ||
    alertStatus.includes("avoid_all_travel_to_parts")
  ) {
    return 3;
  }
  if (alertStatus.includes("avoid_all_but_essential_travel_to_parts")) return 2;
  return 1;
}

function stripHtmlSummary(raw: string | undefined, maxLen = 320): string {
  if (!raw) return "";
  return raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);
}

function buildBaselineSources(entry: CatalogDestinationEntry): VerificationSource[] {
  const ukSlug = UK_GOV_SLUGS[entry.slug];
  const base: VerificationSource[] = [
    {
      id: `kemlu-mission-${entry.slug}`,
      name: `${entry.embassy.missionName} (Kemlu RI)`,
      url: entry.embassy.sourceUrl,
      origin: "AUTOMATED",
      scope: "CONSULAR",
      summary: "Official Indonesian mission consular & WNI protection portal.",
      authorityTier: classifyAuthorityTier(new URL(entry.embassy.sourceUrl).hostname),
      publishedAt: entry.embassy.verifiedAt,
      verifiedAt: entry.embassy.verifiedAt,
      fetchedAt: entry.lastUpdated,
    },
    {
      id: `kemlu-peduliwni-${entry.slug}`,
      name: "Kemlu RI — Peduli WNI (Lapor Diri Portal)",
      url: "https://peduliwni.kemlu.go.id/",
      origin: "AUTOMATED",
      scope: "DOCUMENTS",
      summary: "WNI overseas self-reporting and emergency consular tracking portal.",
      authorityTier: "PRIMARY_OFFICIAL",
      publishedAt: entry.lastUpdated,
      verifiedAt: entry.lastUpdated,
      fetchedAt: entry.lastUpdated,
    },
  ];

  if (ukSlug) {
    base.push({
      id: `ukfcdo-base-${entry.slug}`,
      name: `UK FCDO Travel Advice (${entry.countryName})`,
      url: `https://www.gov.uk/foreign-travel-advice/${ukSlug}`,
      origin: "AUTOMATED",
      scope: "RISK_LEVEL",
      summary: "UK Foreign, Commonwealth & Development Office destination advice.",
      authorityTier: "PRIMARY_OFFICIAL",
      publishedAt: entry.lastUpdated,
      fetchedAt: entry.lastUpdated,
    });
  }
  return base;
}

function matchesCountryNames(
  candidateText: string,
  iso2: string,
  iso3: string,
  nameEn: string,
  categories: string[] = [],
): boolean {
  const titleLower = candidateText.toLowerCase();
  const catLower = categories.map((c) => c.toLowerCase());
  const nameLower = nameEn.toLowerCase();
  return (
    titleLower.startsWith(`${nameLower} `) ||
    titleLower === nameLower ||
    titleLower.includes(`${nameLower} -`) ||
    catLower.includes(iso2.toLowerCase()) ||
    catLower.includes(iso3.toLowerCase())
  );
}

function findCanadaMatch(
  canadaEntries: Record<string, CanadaCountryEntry>,
  iso2: string,
  nameEn: string,
): CanadaCountryEntry | undefined {
  const byIso = canadaEntries[iso2.toUpperCase()];
  if (byIso) return byIso;
  const target = nameEn.toLowerCase();
  return Object.values(canadaEntries).find(
    (item) => item?.eng?.name?.toLowerCase() === target,
  );
}

function findGdacsMatches(
  features: GdacsFeature[],
  iso3: string,
  nameEn: string,
): GdacsFeature[] {
  const isoUpper = iso3.toUpperCase();
  const nameLower = nameEn.toLowerCase();
  return features.filter((f) => {
    const p = f?.properties;
    if (!p) return false;
    const alert = (p.alertlevel ?? "").toLowerCase();
    if (alert !== "red" && alert !== "orange") return false;
    return (
      (p.iso3 ?? "").toUpperCase() === isoUpper ||
      (p.country ?? "").toLowerCase().includes(nameLower)
    );
  });
}

function computeEffectiveLevelFromMetrics(
  metrics: RiskMetricSignal[],
  fallbackLevel: RiskLevel,
): { level: RiskLevel; rationale: string } {
  if (metrics.length === 0) {
    return {
      level: fallbackLevel,
      rationale: "Using curated offline seed baseline (external feeds unreachable).",
    };
  }
  const maxLevel = metrics.reduce<RiskLevel>(
    (max, m) => (m.level > max ? m.level : max),
    1,
  );
  const summary = metrics
    .map((m) => `${m.provider}: L${m.level} (${m.statusText})`)
    .join(" · ");
  return {
    level: maxLevel,
    rationale: `Multi-source evaluation (${summary})`,
  };
}

export async function syncAllAdvisories(force = false): Promise<{
  lastSyncedAt: string | null;
  feedStatus: "live" | "cached" | "seed";
  overlays: Record<string, LiveCountryOverlay>;
}> {
  const cache = getCache();
  const isFresh =
    !force &&
    cache.version === CACHE_SCHEMA_VERSION &&
    cache.overlays.size > 0 &&
    Date.now() - cache.fetchedAtMs < CACHE_TTL_MS;

  if (isFresh) {
    return {
      lastSyncedAt: cache.lastSyncedAt,
      feedStatus: "cached",
      overlays: Object.fromEntries(cache.overlays),
    };
  }

  const nowIso = new Date().toISOString();

  const [stateRes, canadaRes, gdacsRes, ukResults] = await Promise.all([
    Promise.allSettled([
      fetch("https://cadataapi.state.gov/api/TravelAdvisories", {
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: { Accept: "application/json" },
      }),
      fetch("https://data.international.gc.ca/travel-voyage/index-alpha-eng.json", {
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: { Accept: "application/json" },
      }),
      fetch("https://www.gdacs.org/gdacsapi/api/events/geteventlist/MAP", {
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: { Accept: "application/json" },
      }),
    ]).then(([s, c, g]) => [s, c, g] as const),
    Promise.allSettled(
      DESTINATION_CATALOG.map(async (entry) => ({
        slug: entry.slug,
        data: await fetchUkFcdoSource(entry),
      })),
    ),
  ]).then(([[s, c, g], uk]) => [s, c, g, uk] as const);

  const ukBySlug = new Map<
    string,
    NonNullable<Awaited<ReturnType<typeof fetchUkFcdoSource>>>
  >();
  let anyLiveSuccess = false;
  for (const r of ukResults) {
    if (r.status === "fulfilled" && r.value.data) {
      ukBySlug.set(r.value.slug, r.value.data);
      anyLiveSuccess = true;
    }
  }

  if (stateRes.status === "fulfilled" && stateRes.value.ok) {
    try {
      const data = (await stateRes.value.json()) as unknown;
      if (Array.isArray(data)) {
        cache.stateDeptItems = data as StateDeptAdvisoryItem[];
        anyLiveSuccess = true;
      }
    } catch {
      // Ignore malformed State Dept payload
    }
  }

  if (canadaRes.status === "fulfilled" && canadaRes.value.ok) {
    try {
      const data = (await canadaRes.value.json()) as {
        data?: Record<string, CanadaCountryEntry>;
      };
      if (
        data &&
        typeof data === "object" &&
        !Array.isArray(data) &&
        data.data &&
        typeof data.data === "object"
      ) {
        cache.canadaEntries = data.data;
        anyLiveSuccess = true;
      }
    } catch {
      // Ignore malformed Canada payload
    }
  }

  if (gdacsRes.status === "fulfilled" && gdacsRes.value.ok) {
    try {
      const data = (await gdacsRes.value.json()) as {
        features?: GdacsFeature[];
      };
      if (
        data &&
        typeof data === "object" &&
        !Array.isArray(data) &&
        Array.isArray(data.features)
      ) {
        cache.gdacsFeatures = data.features;
        anyLiveSuccess = true;
      }
    } catch {
      // Ignore malformed GDACS payload
    }
  }

  if (!anyLiveSuccess) {
    if (cache.overlays.size > 0) {
      cache.feedStatus = "cached";
      return {
        lastSyncedAt: cache.lastSyncedAt,
        feedStatus: "cached",
        overlays: Object.fromEntries(cache.overlays),
      };
    }

    const seedMap: Record<string, LiveCountryOverlay> = {};
    for (const entry of DESTINATION_CATALOG) {
      seedMap[entry.slug] = {
        slug: entry.slug,
        riskLevel: entry.riskLevel,
        riskCategory: entry.riskCategory,
        riskRationale: "Offline seed baseline (live external feeds unavailable).",
        metricBreakdown: [],
        lastUpdated: entry.lastUpdated,
        feedStatus: "seed",
        sources: buildBaselineSources(entry),
        liveBulletins: [],
      };
    }

    return {
      lastSyncedAt: null,
      feedStatus: "seed",
      overlays: seedMap,
    };
  }

  for (const entry of DESTINATION_CATALOG) {
    const stateMatch = cache.stateDeptItems.find((item) =>
      matchesCountryNames(
        item.Title ?? "",
        entry.iso2,
        entry.iso3,
        entry.countryName,
        item.Category ?? [],
      ),
    );
    const canadaMatch = findCanadaMatch(
      cache.canadaEntries,
      entry.iso2,
      entry.countryName,
    );
    const gdacsMatches = findGdacsMatches(
      cache.gdacsFeatures,
      entry.iso3,
      entry.countryName,
    );

    const metricBreakdown: RiskMetricSignal[] = [];
    const sources: VerificationSource[] = [];
    const liveBulletins: LiveBulletinItem[] = [];
    let latestUpdatedIso = entry.lastUpdated;
    const updateLatestTimestamp = (candidateIso?: string) => {
      if (!candidateIso) return;
      const candidateMs = new Date(candidateIso).getTime();
      const currentMs = new Date(latestUpdatedIso).getTime();
      if (!Number.isNaN(candidateMs) && (Number.isNaN(currentMs) || candidateMs > currentMs)) {
        latestUpdatedIso = new Date(candidateMs).toISOString();
      }
    };

    if (stateMatch) {
      const stateLevel = stateMatch.Title
        ? parseRiskLevelFromTitle(stateMatch.Title)
        : null;
      const stateUpdated = stateMatch.Updated
        ? new Date(stateMatch.Updated).toISOString()
        : nowIso;
      updateLatestTimestamp(stateUpdated);
      const stateUrl =
        stateMatch.Link ??
        "https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories.html";

      if (stateLevel) {
        metricBreakdown.push({
          provider: "U.S. Dept. of State",
          level: stateLevel,
          statusText: `Level ${stateLevel}`,
          url: stateUrl,
          fetchedAt: nowIso,
        });
      }

      if (stateMatch.Link) {
        sources.push({
          id: `statedept-${entry.slug}`,
          name: "U.S. Department of State Travel Advisory",
          url: stateMatch.Link,
          origin: "AUTOMATED",
          scope: "RISK_LEVEL",
          summary: stateMatch.Title ?? "Official U.S. consular travel advisory.",
          authorityTier: "PRIMARY_OFFICIAL",
          httpStatus: 200,
          publishedAt: stateUpdated,
          verifiedAt: nowIso,
          fetchedAt: nowIso,
        });
      }

      const cleanSummary = stripHtmlSummary(stateMatch.Summary, 340);
      if (stateMatch.Title && cleanSummary) {
        const bulletinLevel = stateLevel ?? entry.riskLevel;
        liveBulletins.push({
          id: `live-statedept-${entry.slug}`,
          riskLevel: bulletinLevel,
          severity: riskLevelToSeverity(bulletinLevel),
          title: stateMatch.Title,
          detail: cleanSummary,
          date: stateUpdated.slice(0, 10),
          sourceName: "U.S. Department of State",
          sourceUrl: stateUrl,
          publishedAt: stateUpdated,
          verifiedAt: nowIso,
        });
      }
    }

    if (canadaMatch) {
      const canadaLevel = mapCanadaStateToRiskLevel(canadaMatch["advisory-state"]);
      const canadaSlug = canadaMatch.eng?.["url-slug"];
      const canadaUrl = canadaSlug
        ? `https://travel.gc.ca/destinations/${canadaSlug}`
        : "https://travel.gc.ca/travelling/advisories";
      const rawCanadaDate =
        canadaMatch["date-published"]?.asp ??
        canadaMatch["date-published"]?.date ??
        canadaMatch["date-published"]?.gmt;
      const canadaPublished = rawCanadaDate
        ? new Date(rawCanadaDate).toISOString()
        : nowIso;
      updateLatestTimestamp(canadaPublished);

      if (canadaLevel) {
        metricBreakdown.push({
          provider: "Government of Canada",
          level: canadaLevel,
          statusText: canadaMatch.eng?.["advisory-text"] ?? `Level ${canadaLevel}`,
          url: canadaUrl,
          fetchedAt: nowIso,
        });
      }
      sources.push({
        id: `canada-${entry.slug}`,
        name: `Canada Travel Advice (${entry.countryName})`,
        url: canadaUrl,
        origin: "AUTOMATED",
        scope: "RISK_LEVEL",
        summary: canadaMatch.eng?.["advisory-text"] ?? "Global Affairs Canada advisory.",
        authorityTier: "PRIMARY_OFFICIAL",
        httpStatus: 200,
        publishedAt: canadaPublished,
        verifiedAt: nowIso,
        fetchedAt: nowIso,
      });
    }

    for (const feature of gdacsMatches.slice(0, 2)) {
      const p = feature.properties;
      if (!p) continue;
      const isRed = (p.alertlevel ?? "").toLowerCase() === "red";
      const hazardLevel: RiskLevel = isRed ? 3 : 2;
      const reportUrl =
        p.url?.report ??
        `https://www.gdacs.org/report.aspx?eventid=${p.eventid ?? ""}`;
      const pubIso = p.fromdate ? new Date(p.fromdate).toISOString() : nowIso;
      updateLatestTimestamp(pubIso);

      metricBreakdown.push({
        provider: "GDACS Hazard Feed",
        level: hazardLevel,
        statusText: `${p.alertlevel ?? "Orange"} Alert`,
        url: reportUrl,
        fetchedAt: nowIso,
      });

      sources.push({
        id: `gdacs-${entry.slug}-${p.eventid ?? "evt"}`,
        name: `GDACS ${p.alertlevel ?? ""} Disaster Alert`,
        url: reportUrl,
        origin: "AUTOMATED",
        scope: "BULLETIN",
        summary: p.eventname ?? p.name ?? "Active natural hazard alert.",
        authorityTier: "MULTILATERAL",
        httpStatus: 200,
        publishedAt: pubIso,
        verifiedAt: nowIso,
        fetchedAt: nowIso,
      });

      liveBulletins.push({
        id: `live-gdacs-${entry.slug}-${p.eventid ?? "evt"}`,
        riskLevel: hazardLevel,
        severity: riskLevelToSeverity(hazardLevel),
        title: `GDACS ${p.alertlevel ?? ""} Alert: ${p.eventname ?? p.name ?? "Natural Hazard"}`,
        detail:
          stripHtmlSummary(p.description, 280) ||
          `Active ${p.alertlevel ?? "Orange"} disaster monitoring event affecting ${entry.countryName}.`,
        date: pubIso.slice(0, 10),
        sourceName: "GDACS (UN / European Commission)",
        sourceUrl: reportUrl,
        publishedAt: pubIso,
        verifiedAt: nowIso,
      });
    }

    const ukLive = ukBySlug.get(entry.slug);
    if (ukLive) {
      updateLatestTimestamp(ukLive.source.publishedAt);
      metricBreakdown.push(ukLive.metric);
      sources.push(ukLive.source);
      if (ukLive.bulletin) {
        liveBulletins.push(ukLive.bulletin);
      }
    }

    const baseline = buildBaselineSources(entry);
    sources.push(
      ...(ukLive ? baseline.filter((s) => !s.id.startsWith("ukfcdo")) : baseline),
    );

    const evaluated = computeEffectiveLevelFromMetrics(
      metricBreakdown,
      entry.riskLevel,
    );

    cache.overlays.set(entry.slug, {
      slug: entry.slug,
      riskLevel: evaluated.level,
      riskCategory: riskLevelToCategory(evaluated.level),
      riskRationale: evaluated.rationale,
      metricBreakdown,
      lastUpdated: latestUpdatedIso,
      feedStatus: "live",
      sources,
      liveBulletins,
      liveTitle: stateMatch?.Title,
    });
  }

  cache.version = CACHE_SCHEMA_VERSION;
  cache.lastSyncedAt = nowIso;
  cache.fetchedAtMs = Date.now();
  cache.feedStatus = "live";

  return {
    lastSyncedAt: cache.lastSyncedAt,
    feedStatus: "live",
    overlays: Object.fromEntries(cache.overlays),
  };
}

export async function fetchUkFcdoSource(
  entry: CatalogDestinationEntry,
): Promise<{
  source: VerificationSource;
  metric: RiskMetricSignal;
  bulletin?: LiveBulletinItem;
} | null> {
  const ukSlug = UK_GOV_SLUGS[entry.slug];
  if (!ukSlug) return null;

  const nowIso = new Date().toISOString();
  try {
    const res = await fetch(
      `https://www.gov.uk/api/content/foreign-travel-advice/${ukSlug}`,
      {
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: { Accept: "application/json" },
      },
    );
    if (!res.ok) return null;
    const json = (await res.json()) as unknown;
    if (
      !json ||
      typeof json !== "object" ||
      Array.isArray(json) ||
      (!("web_url" in json) && !("details" in json) && !("title" in json))
    ) {
      return null;
    }

    const fcdo = json as UkFcdoResponse;
    const fullUrl = fcdo.web_url
      ? fcdo.web_url.startsWith("http")
        ? fcdo.web_url
        : `https://www.gov.uk${fcdo.web_url.startsWith("/") ? "" : "/"}${fcdo.web_url}`
      : `https://www.gov.uk/foreign-travel-advice/${ukSlug}`;

    const alertStatuses = fcdo.details?.alert_status ?? [];
    const fcdoLevel = mapUkFcdoStatusToRiskLevel(alertStatuses);
    const statusLabel =
      alertStatuses.length > 0
        ? alertStatuses.join(", ").replace(/_/g, " ")
        : "Normal advice";
    const pubIso = fcdo.public_updated_at ?? entry.lastUpdated;

    const source: VerificationSource = {
      id: `ukfcdo-${entry.slug}`,
      name: `UK FCDO Travel Advice (${entry.countryName})`,
      url: fullUrl,
      origin: "AUTOMATED",
      scope: "RISK_LEVEL",
      summary: `UK FCDO status: ${statusLabel}`,
      authorityTier: "PRIMARY_OFFICIAL",
      httpStatus: res.status,
      publishedAt: pubIso,
      verifiedAt: nowIso,
      fetchedAt: nowIso,
    };

    const metric: RiskMetricSignal = {
      provider: "UK FCDO",
      level: fcdoLevel,
      statusText: statusLabel,
      url: fullUrl,
      fetchedAt: nowIso,
    };

    const bulletin: LiveBulletinItem | undefined =
      fcdoLevel >= 2
        ? {
            id: `live-ukfcdo-${entry.slug}`,
            riskLevel: fcdoLevel,
            severity: riskLevelToSeverity(fcdoLevel),
            title: `UK FCDO Advisory: ${entry.countryName} (${statusLabel})`,
            detail: `UK Foreign, Commonwealth & Development Office reports: ${statusLabel}. Verify entry & regional restrictions via official portal.`,
            date: pubIso.slice(0, 10),
            sourceName: "UK FCDO",
            sourceUrl: fullUrl,
            publishedAt: pubIso,
            verifiedAt: nowIso,
          }
        : undefined;

    return { source, metric, bulletin };
  } catch {
    return null;
  }
}

export async function getAdminSourcesForCountry(
  countryId: number,
  slug: string,
): Promise<VerificationSource[]> {
  const pool = getPool();
  if (pool) {
    try {
      const res = await pool.query<{
        source_id: number;
        source_name: string;
        source_url: string;
        source_origin: "AUTOMATED" | "ADMIN";
        scope: SourceScope | null;
        summary: string | null;
        http_status: number | null;
        published_at: string | null;
        verified_at: string | null;
        updated_at: string;
      }>(
        `SELECT source_id, source_name, source_url, source_origin, scope, summary, http_status, published_at, verified_at, updated_at
         FROM AdvisorySource
         WHERE destination_country_id = $1
         ORDER BY updated_at DESC, source_id DESC;`,
        [countryId],
      );
      return res.rows.map((r) => {
        let tier: AuthorityTier = "SECONDARY";
        try {
          tier = classifyAuthorityTier(new URL(r.source_url).hostname);
        } catch {
          // Keep default
        }
        return {
          id: `db-${r.source_id}`,
          name: r.source_name,
          url: r.source_url,
          origin: r.source_origin,
          scope: r.scope ?? "GENERAL",
          summary: r.summary ?? undefined,
          authorityTier: tier,
          httpStatus: r.http_status,
          publishedAt: r.published_at ?? r.updated_at,
          verifiedAt: r.verified_at ?? r.updated_at,
          fetchedAt: r.updated_at,
        };
      });
    } catch {
      // Fallback to demo store if table/columns aren't migrated yet
    }
  }

  const custom = getDemoStore().customSources.get(slug) ?? [];
  return custom.map((s) => ({
    id: s.id,
    name: s.name,
    url: s.url,
    origin: s.origin,
    scope: s.scope,
    summary: s.summary,
    authorityTier: s.authorityTier,
    httpStatus: s.httpStatus,
    publishedAt: s.publishedAt,
    verifiedAt: s.verifiedAt,
    fetchedAt: s.fetchedAt,
  }));
}

export async function getEnrichedCountryAdvisory(
  entry: CatalogDestinationEntry,
): Promise<{
  riskLevel: RiskLevel;
  riskCategory: RiskCategory;
  riskRationale: string;
  metricBreakdown: RiskMetricSignal[];
  lastUpdated: string;
  lastSyncedAt: string | null;
  feedStatus: "live" | "cached" | "seed";
  sources: VerificationSource[];
  liveBulletins: LiveBulletinItem[];
}> {
  const syncResult = await syncAllAdvisories(false);
  const liveOverlay = syncResult.overlays[entry.slug];
  const adminSources = await getAdminSourcesForCountry(entry.countryId, entry.slug);
  const demoOverride = getDemoStore().riskOverrides.get(entry.slug);

  const baseSources = liveOverlay?.sources ?? buildBaselineSources(entry);
  const metricBreakdown: RiskMetricSignal[] = [
    ...(liveOverlay?.metricBreakdown ?? []),
  ];

  if (demoOverride) {
    metricBreakdown.unshift({
      provider: "Admin / Kemlu RI Override",
      level: demoOverride.riskLevel,
      statusText: demoOverride.rationale || `Admin set L${demoOverride.riskLevel}`,
      url: demoOverride.sourceUrl ?? entry.embassy.sourceUrl,
      fetchedAt: demoOverride.updatedAt,
    });
  }

  const evaluated = demoOverride
    ? {
        level: demoOverride.riskLevel,
        rationale:
          demoOverride.rationale ||
          `Administrator risk override to Level ${demoOverride.riskLevel}.`,
      }
    : computeEffectiveLevelFromMetrics(metricBreakdown, entry.riskLevel);

  const liveBulletins: LiveBulletinItem[] = [
    ...(liveOverlay?.liveBulletins ?? []),
  ];

  const effectiveUpdated =
    demoOverride?.updatedAt ?? liveOverlay?.lastUpdated ?? entry.lastUpdated;

  return {
    riskLevel: evaluated.level,
    riskCategory: riskLevelToCategory(evaluated.level),
    riskRationale: evaluated.rationale,
    metricBreakdown,
    lastUpdated: effectiveUpdated,
    lastSyncedAt: syncResult.lastSyncedAt,
    feedStatus: syncResult.feedStatus,
    sources: [...adminSources, ...baseSources],
    liveBulletins,
  };
}

/**
 * Dynamic multi-source advisory resolution for Tier 2 global countries
 * outside the 20-country curated Tier 1 catalog.
 */
export async function getGlobalCountryAdvisory(
  country: GlobalCountryEntry,
): Promise<{
  riskLevel: RiskLevel;
  riskCategory: RiskCategory;
  riskRationale: string;
  metricBreakdown: RiskMetricSignal[];
  lastUpdated: string;
  lastSyncedAt: string | null;
  feedStatus: "live" | "cached" | "seed";
  sources: VerificationSource[];
  liveBulletins: LiveBulletinItem[];
  liveTitle?: string;
  summaryText?: string;
}> {
  const syncResult = await syncAllAdvisories(false);
  const cache = getCache();
  const nowIso = new Date().toISOString();

  const stateMatch = cache.stateDeptItems.find((item) =>
    matchesCountryNames(
      item.Title ?? "",
      country.iso2,
      country.iso3,
      country.nameEn,
      item.Category ?? [],
    ),
  );
  const canadaMatch = findCanadaMatch(
    cache.canadaEntries,
    country.iso2,
    country.nameEn,
  );
  const gdacsMatches = findGdacsMatches(
    cache.gdacsFeatures,
    country.iso3,
    country.nameEn,
  );

  const metricBreakdown: RiskMetricSignal[] = [];
  const sources: VerificationSource[] = [];
  const liveBulletins: LiveBulletinItem[] = [];
  let updatedIso = nowIso;

  if (stateMatch) {
    const level = stateMatch.Title
      ? parseRiskLevelFromTitle(stateMatch.Title)
      : null;
    updatedIso = stateMatch.Updated
      ? new Date(stateMatch.Updated).toISOString()
      : nowIso;
    const link =
      stateMatch.Link ??
      "https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories.html";

    if (level) {
      metricBreakdown.push({
        provider: "U.S. Dept. of State",
        level,
        statusText: `Level ${level}`,
        url: link,
        fetchedAt: nowIso,
      });
    }
    if (stateMatch.Link) {
      sources.push({
        id: `statedept-${country.slug}`,
        name: "U.S. Department of State Travel Advisory",
        url: stateMatch.Link,
        origin: "AUTOMATED",
        scope: "RISK_LEVEL",
        summary: stateMatch.Title ?? "Official U.S. consular travel advisory.",
        authorityTier: "PRIMARY_OFFICIAL",
        httpStatus: 200,
        publishedAt: updatedIso,
        verifiedAt: nowIso,
        fetchedAt: nowIso,
      });
    }
    const cleanSummary = stripHtmlSummary(stateMatch.Summary, 340);
    if (stateMatch.Title && cleanSummary) {
      const bLevel = level ?? 1;
      liveBulletins.push({
        id: `global-statedept-${country.slug}`,
        riskLevel: bLevel,
        severity: riskLevelToSeverity(bLevel),
        title: stateMatch.Title,
        detail: cleanSummary,
        date: updatedIso.slice(0, 10),
        sourceName: "U.S. Department of State",
        sourceUrl: link,
        publishedAt: updatedIso,
        verifiedAt: nowIso,
      });
    }
  }

  if (canadaMatch) {
    const canadaLevel = mapCanadaStateToRiskLevel(canadaMatch["advisory-state"]);
    const canadaSlug = canadaMatch.eng?.["url-slug"];
    const canadaUrl = canadaSlug
      ? `https://travel.gc.ca/destinations/${canadaSlug}`
      : "https://travel.gc.ca/travelling/advisories";
    if (canadaLevel) {
      metricBreakdown.push({
        provider: "Government of Canada",
        level: canadaLevel,
        statusText: canadaMatch.eng?.["advisory-text"] ?? `Level ${canadaLevel}`,
        url: canadaUrl,
        fetchedAt: nowIso,
      });
    }
    sources.push({
      id: `canada-${country.slug}`,
      name: `Canada Travel Advice (${country.nameEn})`,
      url: canadaUrl,
      origin: "AUTOMATED",
      scope: "RISK_LEVEL",
      summary: canadaMatch.eng?.["advisory-text"] ?? "Global Affairs Canada advisory.",
      authorityTier: "PRIMARY_OFFICIAL",
      httpStatus: 200,
      publishedAt: updatedIso,
      verifiedAt: nowIso,
      fetchedAt: nowIso,
    });
  }

  for (const feature of gdacsMatches.slice(0, 2)) {
    const p = feature.properties;
    if (!p) continue;
    const isRed = (p.alertlevel ?? "").toLowerCase() === "red";
    const hazardLevel: RiskLevel = isRed ? 3 : 2;
    const reportUrl =
      p.url?.report ??
      `https://www.gdacs.org/report.aspx?eventid=${p.eventid ?? ""}`;
    metricBreakdown.push({
      provider: "GDACS Hazard Feed",
      level: hazardLevel,
      statusText: `${p.alertlevel ?? "Orange"} Alert`,
      url: reportUrl,
      fetchedAt: nowIso,
    });
    liveBulletins.push({
      id: `global-gdacs-${country.slug}-${p.eventid ?? "evt"}`,
      riskLevel: hazardLevel,
      severity: riskLevelToSeverity(hazardLevel),
      title: `GDACS ${p.alertlevel ?? ""} Alert: ${p.eventname ?? p.name ?? "Natural Hazard"}`,
      detail:
        stripHtmlSummary(p.description, 280) ||
        `Active ${p.alertlevel ?? "Orange"} hazard event affecting ${country.nameEn}.`,
      date: nowIso.slice(0, 10),
      sourceName: "GDACS (UN / European Commission)",
      sourceUrl: reportUrl,
      publishedAt: nowIso,
      verifiedAt: nowIso,
    });
  }

  sources.push({
    id: `kemlu-peduliwni-${country.slug}`,
    name: "Kemlu RI — Peduli WNI (Lapor Diri Portal)",
    url: "https://peduliwni.kemlu.go.id/",
    origin: "AUTOMATED",
    scope: "CONSULAR",
    summary: "Indonesian Ministry of Foreign Affairs WNI registration & Safe Travel directory.",
    authorityTier: "PRIMARY_OFFICIAL",
    publishedAt: updatedIso,
    fetchedAt: nowIso,
  });

  const knownUkSlug =
    UK_GLOBAL_SLUG_OVERRIDES[country.slug] ??
    (country.nameEn.match(/^[A-Za-z\s-]+$/)
      ? country.nameEn.toLowerCase().replace(/\s+/g, "-")
      : undefined);

  if (knownUkSlug && country.slug !== "gbr") {
    sources.push({
      id: `ukfcdo-base-${country.slug}`,
      name: `UK FCDO Travel Advice (${country.nameEn})`,
      url: `https://www.gov.uk/foreign-travel-advice/${knownUkSlug}`,
      origin: "AUTOMATED",
      scope: "RISK_LEVEL",
      summary: "UK Foreign, Commonwealth & Development Office country advice.",
      authorityTier: "PRIMARY_OFFICIAL",
      publishedAt: updatedIso,
      fetchedAt: nowIso,
    });
  }

  const evaluated = computeEffectiveLevelFromMetrics(metricBreakdown, 1);
  const cleanSummary = stripHtmlSummary(stateMatch?.Summary, 320) || undefined;

  return {
    riskLevel: evaluated.level,
    riskCategory: riskLevelToCategory(evaluated.level),
    riskRationale: evaluated.rationale,
    metricBreakdown,
    lastUpdated: updatedIso,
    lastSyncedAt: syncResult.lastSyncedAt,
    feedStatus:
      stateMatch || canadaMatch || gdacsMatches.length > 0
        ? syncResult.feedStatus
        : "seed",
    sources,
    liveBulletins,
    liveTitle: stateMatch?.Title,
    summaryText: cleanSummary,
  };
}
