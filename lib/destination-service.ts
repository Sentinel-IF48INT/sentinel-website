/**
 * SENTINEL — DestinationController (UC-01, UC-02, UC-10, server-only).
 *
 * Dual-mode persistence with PG/demo-seed parity:
 *   - PostgreSQL (`pg`) when DATABASE_URL is configured (returns 503 on error)
 *   - In-memory 20-country catalog (`demo-seed`) when DATABASE_URL is omitted
 */

import {
  getEnrichedCountryAdvisory,
  getGlobalCountryAdvisory,
  type LiveBulletinItem,
  type VerificationSource,
} from "./advisory-sync";
import { getPool } from "./db";
import { getDemoStore } from "./demo-store";
import {
  DESTINATION_CATALOG,
  findCatalogEntry,
  getRequiredDocumentsForCountry,
  type CatalogDestinationEntry,
  type RequiredDocumentItem,
} from "./destination-catalog";
import { findGlobalCountry } from "./global-countries";
import {
  Destination,
  EmergencyContact,
  RiskCategory,
  SafetyAlert,
  type DestinationRow,
  type EmergencyContactRow,
  type RiskLevel,
  type RiskMetricSignal,
  type SafetyAlertRow,
} from "./models";

export interface AlertDTO {
  id: string;
  alertId: number;
  riskLevel: RiskLevel;
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  date: string;
  detail: string;
  sourceName?: string;
  sourceUrl?: string;
  publishedAt?: string;
  verifiedAt?: string;
}

export interface EmbassyDTO {
  missionName: string;
  address: string;
  hotline: string;
  localEmergency: string;
  email: string;
  sourceUrl?: string;
  verifiedAt?: string;
}

export interface DestinationProfileDTO {
  slug: string;
  iso2: string;
  countryName: string;
  nameId: string;
  region: string;
  capital: string;
  isCurated: boolean;
  riskLevel: RiskLevel;
  riskCategory: "LOW" | "ELEVATED" | "CRITICAL";
  riskRationale?: string;
  metricBreakdown?: RiskMetricSignal[];
  lng: number;
  lat: number;
  imageUrl: string;
  lastUpdated: string;
  lastSyncedAt: string | null;
  feedStatus: "live" | "cached" | "seed";
  sources: VerificationSource[];
  summary: string;
  generalInfo: string;
  destination: {
    countryId: number;
    countryName: string;
    isoAlpha3Code: string;
    riskCategory: "LOW" | "ELEVATED" | "CRITICAL";
    generalInfo: string;
  };
  activeAlerts: AlertDTO[];
  embassy: EmbassyDTO;
  requiredDocuments: RequiredDocumentItem[];
}

export type DestinationSearchResult =
  | {
      ok: true;
      status: 200;
      code: "OK";
      dataSource: "postgresql" | "demo-seed";
      query: string;
      profile: DestinationProfileDTO;
    }
  | {
      ok: false;
      status: 400 | 404 | 503;
      code: "INVALID_QUERY" | "NOT_WHITELISTED" | "DB_UNAVAILABLE";
      dataSource: "postgresql" | "demo-seed";
      query: string;
      profile: null;
      error: string;
    };

const SUSPICIOUS_QUERY_PATTERN =
  /(<|>|;|--|\/\*|\*\/|\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|EXEC|SCRIPT)\b|['"`=])/i;

function riskLevelToSeverity(
  level: RiskLevel,
): "INFO" | "WARNING" | "CRITICAL" {
  if (level >= 4) return "CRITICAL";
  if (level >= 2) return "WARNING";
  return "INFO";
}

function mergeRequiredDocuments(
  slug: string,
  effectiveRiskLevel: RiskLevel,
  overrides: RequiredDocumentItem[],
): RequiredDocumentItem[] {
  const base = getRequiredDocumentsForCountry(slug, effectiveRiskLevel);
  if (overrides.length === 0) return base;

  const byId = new Map<string, RequiredDocumentItem>();
  for (const item of base) {
    byId.set(item.id, item);
  }
  for (const ov of overrides) {
    if ((ov.minRiskLevel ?? 1) <= effectiveRiskLevel) {
      byId.set(ov.id, ov);
    }
  }
  return Array.from(byId.values());
}

function mergeAlertsWithLiveBulletins(
  slug: string,
  entityAlerts: SafetyAlert[],
  liveBulletins: LiveBulletinItem[],
  fallbackDate: string,
): AlertDTO[] {
  const mappedEntities: AlertDTO[] = entityAlerts.map((alert) => {
    const pub = alert.getPublishedAt();
    return {
      id: `${slug}-${alert.getAlertId()}`,
      alertId: alert.getAlertId(),
      riskLevel: alert.getRiskLevel(),
      severity: riskLevelToSeverity(alert.getRiskLevel()),
      title: alert.getTitle(),
      date: pub ? pub.slice(0, 10) : fallbackDate,
      detail: alert.getDetail(),
      sourceName: alert.getSourceName() || undefined,
      sourceUrl: alert.getSourceUrl() || undefined,
      publishedAt: pub || undefined,
      verifiedAt: alert.getVerifiedAt() || undefined,
    };
  });

  const mappedLive: AlertDTO[] = liveBulletins.map((lb, idx) => ({
    id: lb.id,
    alertId: 9000 + idx,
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

  return [...mappedEntities, ...mappedLive].sort(
    (a, b) => b.riskLevel - a.riskLevel,
  );
}

function buildDTOFromEntities(
  dest: Destination,
  catalogMeta: CatalogDestinationEntry,
  enrichment: {
    riskLevel: RiskLevel;
    riskCategory: RiskCategory;
    riskRationale: string;
    metricBreakdown: RiskMetricSignal[];
    lastUpdated: string;
    lastSyncedAt: string | null;
    feedStatus: "live" | "cached" | "seed";
    sources: VerificationSource[];
    liveBulletins: LiveBulletinItem[];
  },
  requiredDocuments: RequiredDocumentItem[],
  effectiveRiskLevel: RiskLevel,
  effectiveCategory: RiskCategory,
): DestinationProfileDTO {
  const profile = dest.getSafetyProfile();
  const primaryContact = profile.emergencyContacts[0];

  return {
    slug: catalogMeta.slug,
    iso2: catalogMeta.iso2,
    countryName: dest.getCountryName(),
    nameId: catalogMeta.nameId,
    region: catalogMeta.region,
    capital: catalogMeta.capital,
    isCurated: true,
    riskLevel: effectiveRiskLevel,
    riskCategory: effectiveCategory,
    riskRationale: enrichment.riskRationale,
    metricBreakdown: enrichment.metricBreakdown,
    lng: catalogMeta.lng,
    lat: catalogMeta.lat,
    imageUrl: catalogMeta.imageUrl,
    lastUpdated: enrichment.lastUpdated,
    lastSyncedAt: enrichment.lastSyncedAt,
    feedStatus: enrichment.feedStatus,
    sources: enrichment.sources,
    summary: dest.getGeneralInfo(),
    generalInfo: dest.getGeneralInfo(),
    destination: {
      countryId: dest.getCountryId(),
      countryName: dest.getCountryName(),
      isoAlpha3Code: dest.getIsoAlpha3Code(),
      riskCategory: effectiveCategory,
      generalInfo: dest.getGeneralInfo(),
    },
    activeAlerts: mergeAlertsWithLiveBulletins(
      catalogMeta.slug,
      profile.activeAlerts,
      enrichment.liveBulletins,
      catalogMeta.lastUpdated,
    ),
    embassy: {
      missionName:
        primaryContact?.getMissionName() || catalogMeta.embassy.missionName,
      address: primaryContact?.getAddress() || catalogMeta.embassy.address,
      hotline: primaryContact?.getHotline() || catalogMeta.embassy.hotline,
      localEmergency:
        primaryContact?.getLocalEmergency() ||
        catalogMeta.embassy.localEmergency,
      email: primaryContact?.getEmail() || catalogMeta.embassy.email,
      sourceUrl:
        primaryContact?.getSourceUrl() || catalogMeta.embassy.sourceUrl,
      verifiedAt:
        primaryContact?.getVerifiedAt() || catalogMeta.embassy.verifiedAt,
    },
    requiredDocuments,
  };
}

export class DestinationController {
  public static validateSearchQuery(rawQuery: string): {
    valid: boolean;
    normalized: string;
    error?: string;
  } {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      return {
        valid: false,
        normalized: "",
        error: "Search query cannot be empty.",
      };
    }
    if (trimmed.length > 80) {
      return {
        valid: false,
        normalized: trimmed,
        error: "Search query exceeds the 80-character limit.",
      };
    }
    if (SUSPICIOUS_QUERY_PATTERN.test(trimmed)) {
      return {
        valid: false,
        normalized: trimmed,
        error: "Search query contains disallowed characters or patterns.",
      };
    }
    return { valid: true, normalized: trimmed };
  }

  public static async searchDestination(
    rawQuery: string,
  ): Promise<DestinationSearchResult> {
    const validation = DestinationController.validateSearchQuery(rawQuery);
    const pool = getPool();
    const dataSource: "postgresql" | "demo-seed" = pool
      ? "postgresql"
      : "demo-seed";

    if (!validation.valid) {
      return {
        ok: false,
        status: 400,
        code: "INVALID_QUERY",
        dataSource,
        query: rawQuery,
        profile: null,
        error: validation.error ?? "Invalid search query.",
      };
    }

    const catalogMatch = findCatalogEntry(validation.normalized);
    if (!catalogMatch) {
      const globalMatch = findGlobalCountry(validation.normalized);
      if (!globalMatch) {
        return {
          ok: false,
          status: 404,
          code: "NOT_WHITELISTED",
          dataSource,
          query: validation.normalized,
          profile: null,
          error: "Destination country not found.",
        };
      }

      const globalAdvisory = await getGlobalCountryAdvisory(globalMatch);
      const alertSeverity = riskLevelToSeverity(globalAdvisory.riskLevel);
      const summaryText =
        globalAdvisory.summaryText ??
        `Global travel safety feed for ${globalMatch.nameEn} (${globalMatch.nameId}). Verify entry requirements and register via Kemlu Peduli WNI before departure.`;

      const globalAlerts: AlertDTO[] =
        globalAdvisory.liveBulletins.length > 0
          ? globalAdvisory.liveBulletins.map((lb, idx) => ({
              id: lb.id,
              alertId: idx + 1,
              riskLevel: lb.riskLevel,
              severity: lb.severity,
              title: lb.title,
              date: lb.date,
              detail: lb.detail,
              sourceName: lb.sourceName,
              sourceUrl: lb.sourceUrl,
              publishedAt: lb.publishedAt,
              verifiedAt: lb.verifiedAt,
            }))
          : [
              {
                id: `${globalMatch.slug}-global-1`,
                alertId: 1,
                riskLevel: globalAdvisory.riskLevel,
                severity: alertSeverity,
                title:
                  globalAdvisory.liveTitle ??
                  `General Travel Advisory — ${globalMatch.nameEn}`,
                date: globalAdvisory.lastUpdated.slice(0, 10),
                detail: summaryText,
                sourceName: "Kemlu RI — Peduli WNI",
                sourceUrl: "https://peduliwni.kemlu.go.id/",
                publishedAt: globalAdvisory.lastUpdated,
                verifiedAt: globalAdvisory.lastUpdated,
              },
            ];

      const globalProfile: DestinationProfileDTO = {
        slug: globalMatch.slug,
        iso2: globalMatch.iso2,
        countryName: globalMatch.nameEn,
        nameId: globalMatch.nameId,
        region: globalMatch.region,
        capital: globalMatch.capital,
        isCurated: false,
        riskLevel: globalAdvisory.riskLevel,
        riskCategory: globalAdvisory.riskCategory,
        riskRationale: globalAdvisory.riskRationale,
        metricBreakdown: globalAdvisory.metricBreakdown,
        lng: globalMatch.lng,
        lat: globalMatch.lat,
        imageUrl:
          "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=400&q=80",
        lastUpdated: globalAdvisory.lastUpdated,
        lastSyncedAt: globalAdvisory.lastSyncedAt,
        feedStatus: globalAdvisory.feedStatus,
        sources: globalAdvisory.sources,
        summary: summaryText,
        generalInfo: summaryText,
        destination: {
          countryId: 0,
          countryName: globalMatch.nameEn,
          isoAlpha3Code: globalMatch.iso3,
          riskCategory: globalAdvisory.riskCategory,
          generalInfo: summaryText,
        },
        activeAlerts: globalAlerts,
        embassy: {
          missionName: `KBRI / Indonesian Mission (${globalMatch.region} — via Kemlu RI)`,
          address: `Consult Kemlu Safe Travel / Peduli WNI for accredited KBRI serving ${globalMatch.nameEn}`,
          hotline: "+62 812-9007-0027 (Kemlu WNI 24/7)",
          localEmergency: "112 / 911",
          email: "perlindungan.wni@kemlu.go.id",
          sourceUrl: "https://peduliwni.kemlu.go.id/",
          verifiedAt: globalAdvisory.lastUpdated,
        },
        requiredDocuments: getRequiredDocumentsForCountry(
          globalMatch.slug,
          globalAdvisory.riskLevel,
        ),
      };

      return {
        ok: true,
        status: 200,
        code: "OK",
        dataSource,
        query: validation.normalized,
        profile: globalProfile,
      };
    }

    if (pool) {
      try {
        const destRes = await pool.query<DestinationRow>(
          `SELECT country_id, country_name, iso_alpha_3_code, is_whitelisted, risk_category, risk_level, risk_rationale, general_info
           FROM Destination
           WHERE UPPER(iso_alpha_3_code) = UPPER($1) AND is_whitelisted = TRUE
           LIMIT 1;`,
          [catalogMatch.iso3],
        );

        const row = destRes.rows[0];
        if (!row) {
          return {
            ok: false,
            status: 404,
            code: "NOT_WHITELISTED",
            dataSource: "postgresql",
            query: validation.normalized,
            profile: null,
            error: "Destination not found in the 20-country WNI whitelist.",
          };
        }

        const dest = Destination.fromRow(row);

        const [alertsRes, contactsRes, docsRes] = await Promise.all([
          pool.query<SafetyAlertRow>(
            `SELECT alert_id, destination_country_id, risk_level, title, detail, is_active, source_name, source_url, published_at, verified_at
             FROM SafetyAlert
             WHERE destination_country_id = $1 AND is_active = TRUE
             ORDER BY risk_level DESC, alert_id ASC;`,
            [dest.getCountryId()],
          ),
          pool.query<EmergencyContactRow>(
            `SELECT contact_id, destination_country_id, mission_name, address, hotline, local_emergency, email, source_url, verified_at
             FROM EmergencyContact
             WHERE destination_country_id = $1
             ORDER BY contact_id ASC;`,
            [dest.getCountryId()],
          ),
          pool.query<{
            doc_key: string;
            label: string;
            category: RequiredDocumentItem["category"];
            mandatory: boolean;
            min_risk_level: RiskLevel;
            note: string | null;
            source_url: string | null;
            verified_at: string | null;
          }>(
            `SELECT doc_key, label, category, mandatory, min_risk_level, note, source_url, verified_at
             FROM RequiredDocument
             WHERE destination_country_id = $1
             ORDER BY doc_id ASC;`,
            [dest.getCountryId()],
          ),
        ]);

        for (const alertRow of alertsRes.rows) {
          dest.addSafetyAlert(SafetyAlert.fromRow(alertRow));
        }
        for (const contactRow of contactsRes.rows) {
          dest.addEmergencyContact(EmergencyContact.fromRow(contactRow));
        }

        const enrichment = await getEnrichedCountryAdvisory(catalogMatch);

        // Reconcile DB admin rationale/level with live multi-source enrichment
        const dbHasAdminRationale = Boolean(
          row.risk_rationale && !row.risk_rationale.startsWith("Seed baseline"),
        );
        const effectiveRiskLevel: RiskLevel =
          dbHasAdminRationale && row.risk_level
            ? (Number(row.risk_level) as RiskLevel)
            : enrichment.metricBreakdown.length > 0
              ? enrichment.riskLevel
              : dest.getCurrentRiskLevel();
        const effectiveCategory =
          effectiveRiskLevel === 1
            ? RiskCategory.LOW
            : effectiveRiskLevel === 4
              ? RiskCategory.CRITICAL
              : RiskCategory.ELEVATED;
        if (dbHasAdminRationale && row.risk_rationale) {
          enrichment.riskRationale = row.risk_rationale;
          enrichment.metricBreakdown.unshift({
            provider: "Admin / Kemlu RI Override",
            level: effectiveRiskLevel,
            statusText: row.risk_rationale,
            url: catalogMatch.embassy.sourceUrl,
            fetchedAt: enrichment.lastUpdated,
          });
        }

        const docOverrides: RequiredDocumentItem[] = docsRes.rows.map((r) => ({
          id: r.doc_key,
          label: r.label,
          category: r.category,
          mandatory: r.mandatory,
          minRiskLevel: r.min_risk_level,
          note: r.note ?? undefined,
          sourceUrl: r.source_url ?? undefined,
          verifiedAt: r.verified_at
            ? new Date(r.verified_at).toISOString()
            : undefined,
        }));

        const requiredDocuments = mergeRequiredDocuments(
          catalogMatch.slug,
          effectiveRiskLevel,
          docOverrides,
        );

        return {
          ok: true,
          status: 200,
          code: "OK",
          dataSource: "postgresql",
          query: validation.normalized,
          profile: buildDTOFromEntities(
            dest,
            catalogMatch,
            enrichment,
            requiredDocuments,
            effectiveRiskLevel,
            effectiveCategory,
          ),
        };
      } catch (err) {
        console.error("[DestinationController] PostgreSQL query failed:", err);
        return {
          ok: false,
          status: 503,
          code: "DB_UNAVAILABLE",
          dataSource: "postgresql",
          query: validation.normalized,
          profile: null,
          error: "Destination service unavailable. Please try again later.",
        };
      }
    }

    // Demo-seed mode (enriched with multi-source live feeds + admin overrides)
    const store = getDemoStore();
    const enrichment = await getEnrichedCountryAdvisory(catalogMatch);
    const demoOverride = store.riskOverrides.get(catalogMatch.slug);
    const effectiveCategory = demoOverride
      ? demoOverride.riskCategory
      : enrichment.riskCategory;
    const effectiveRiskLevel = demoOverride
      ? demoOverride.riskLevel
      : enrichment.riskLevel;

    const dest = new Destination(
      catalogMatch.countryId,
      catalogMatch.countryName,
      catalogMatch.iso3,
      true,
      effectiveCategory,
      catalogMatch.generalInfo,
    );

    const adminBulletins = store.bulletinOverrides.get(catalogMatch.slug);
    if (adminBulletins && adminBulletins.length > 0) {
      for (const b of adminBulletins) {
        if (b.isActive) {
          dest.addSafetyAlert(
            new SafetyAlert(
              b.alertId,
              catalogMatch.countryId,
              b.riskLevel,
              b.title,
              b.detail,
              true,
              {
                sourceName: b.sourceName,
                sourceUrl: b.sourceUrl,
                publishedAt: b.publishedAt,
                verifiedAt: b.verifiedAt,
              },
            ),
          );
        }
      }
    } else {
      dest.addSafetyAlert(
        new SafetyAlert(
          catalogMatch.alert.alertId,
          catalogMatch.countryId,
          catalogMatch.riskLevel,
          catalogMatch.alert.title,
          catalogMatch.alert.detail,
          true,
          {
            sourceName: catalogMatch.alert.sourceName,
            sourceUrl: catalogMatch.alert.sourceUrl,
            publishedAt: catalogMatch.alert.date,
            verifiedAt: catalogMatch.alert.verifiedAt,
          },
        ),
      );
    }

    const embassyOv = store.embassyOverrides.get(catalogMatch.slug);
    dest.addEmergencyContact(
      new EmergencyContact(
        catalogMatch.embassy.contactId,
        catalogMatch.countryId,
        embassyOv?.missionName ?? catalogMatch.embassy.missionName,
        embassyOv?.hotline ?? catalogMatch.embassy.hotline,
        embassyOv?.email ?? catalogMatch.embassy.email,
        {
          address: embassyOv?.address ?? catalogMatch.embassy.address,
          localEmergency:
            embassyOv?.localEmergency ?? catalogMatch.embassy.localEmergency,
          sourceUrl: embassyOv?.sourceUrl ?? catalogMatch.embassy.sourceUrl,
          verifiedAt: embassyOv?.verifiedAt ?? catalogMatch.embassy.verifiedAt,
        },
      ),
    );

    const docOverrides = store.documentOverrides.get(catalogMatch.slug) ?? [];
    const requiredDocuments = mergeRequiredDocuments(
      catalogMatch.slug,
      effectiveRiskLevel,
      docOverrides,
    );

    const dto = buildDTOFromEntities(
      dest,
      catalogMatch,
      enrichment,
      requiredDocuments,
      effectiveRiskLevel,
      effectiveCategory,
    );

    return {
      ok: true,
      status: 200,
      code: "OK",
      dataSource: "demo-seed",
      query: validation.normalized,
      profile: dto,
    };
  }

  public static async listDestinations(): Promise<{
    dataSource: "postgresql" | "demo-seed";
    overrides: Record<
      string,
      {
        riskLevel: RiskLevel;
        riskCategory: RiskCategory;
        rationale?: string;
        sourceUrl?: string;
      }
    >;
  }> {
    const pool = getPool();
    if (pool) {
      try {
        const res = await pool.query<{
          iso_alpha_3_code: string;
          risk_category: string;
          risk_level: number | null;
          risk_rationale: string | null;
          max_risk: number | null;
        }>(
          `SELECT d.iso_alpha_3_code, d.risk_category, d.risk_level, d.risk_rationale, MAX(a.risk_level) AS max_risk
           FROM Destination d
           LEFT JOIN SafetyAlert a ON a.destination_country_id = d.country_id AND a.is_active = TRUE
           WHERE d.is_whitelisted = TRUE
           GROUP BY d.country_id, d.iso_alpha_3_code, d.risk_category, d.risk_level, d.risk_rationale;`,
        );
        const overrides: Record<
          string,
          {
            riskLevel: RiskLevel;
            riskCategory: RiskCategory;
            rationale?: string;
          }
        > = {};
        for (const row of res.rows) {
          const slug = row.iso_alpha_3_code.trim().toLowerCase();
          const cat = (row.risk_category as RiskCategory) || RiskCategory.LOW;
          const level = (row.risk_level ??
            row.max_risk ??
            (cat === RiskCategory.CRITICAL
              ? 4
              : cat === RiskCategory.ELEVATED
                ? 2
                : 1)) as RiskLevel;
          overrides[slug] = {
            riskLevel: level,
            riskCategory: cat,
            rationale: row.risk_rationale ?? undefined,
          };
        }
        return { dataSource: "postgresql", overrides };
      } catch {
        // Fallback to demo overrides if DB is temporarily unreachable
      }
    }

    const overrides: Record<
      string,
      {
        riskLevel: RiskLevel;
        riskCategory: RiskCategory;
        rationale?: string;
        sourceUrl?: string;
      }
    > = {};
    for (const entry of DESTINATION_CATALOG) {
      const ov = getDemoStore().riskOverrides.get(entry.slug);
      if (ov) {
        overrides[entry.slug] = {
          riskLevel: ov.riskLevel,
          riskCategory: ov.riskCategory,
          rationale: ov.rationale,
          sourceUrl: ov.sourceUrl,
        };
      }
    }
    return { dataSource: "demo-seed", overrides };
  }
}
