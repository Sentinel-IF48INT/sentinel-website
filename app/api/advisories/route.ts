/**
 * GET /api/advisories
 * Returns multi-source risk levels, metric breakdowns, verified sources,
 * live bulletins, and diplomatic/document enrichment for all 20 curated countries.
 */

import { NextResponse } from "next/server";
import {
  getAdminSourcesForCountry,
  syncAllAdvisories,
  type LiveCountryOverlay,
} from "@/lib/advisory-sync";
import { getDemoStore } from "@/lib/demo-store";
import {
  DESTINATION_CATALOG,
  getRequiredDocumentsForCountry,
} from "@/lib/destination-catalog";

export async function GET() {
  const syncResult = await syncAllAdvisories(false);
  const demoStore = getDemoStore();

  const merged: Record<string, LiveCountryOverlay & {
    requiredDocuments: ReturnType<typeof getRequiredDocumentsForCountry>;
  }> = {};

  await Promise.all(
    DESTINATION_CATALOG.map(async (entry) => {
      const base = syncResult.overlays[entry.slug];
      const adminSources = await getAdminSourcesForCountry(
        entry.countryId,
        entry.slug,
      );
      const override = demoStore.riskOverrides.get(entry.slug);

      const effectiveLevel =
        override?.riskLevel ?? base?.riskLevel ?? entry.riskLevel;
      const effectiveCategory =
        override?.riskCategory ?? base?.riskCategory ?? entry.riskCategory;

      const metricBreakdown = [...(base?.metricBreakdown ?? [])];
      if (override) {
        metricBreakdown.unshift({
          provider: "Admin / Kemlu RI Override",
          level: override.riskLevel,
          statusText: override.rationale || `Admin set L${override.riskLevel}`,
          url: override.sourceUrl ?? entry.embassy.sourceUrl,
          fetchedAt: override.updatedAt,
        });
      }

      const docOverrides = demoStore.documentOverrides.get(entry.slug) ?? [];
      const baseDocs = getRequiredDocumentsForCountry(entry.slug, effectiveLevel);
      const docMap = new Map(baseDocs.map((d) => [d.id, d]));
      for (const ov of docOverrides) {
        if ((ov.minRiskLevel ?? 1) <= effectiveLevel) {
          docMap.set(ov.id, ov);
        }
      }

      merged[entry.slug] = {
        slug: entry.slug,
        riskLevel: effectiveLevel,
        riskCategory: effectiveCategory,
        riskRationale: override?.rationale || base?.riskRationale,
        metricBreakdown,
        lastUpdated:
          override?.updatedAt ?? base?.lastUpdated ?? entry.lastUpdated,
        feedStatus: base?.feedStatus ?? syncResult.feedStatus,
        sources: [...adminSources, ...(base?.sources ?? [])],
        liveBulletins: base?.liveBulletins ?? [],
        liveTitle: base?.liveTitle,
        requiredDocuments: Array.from(docMap.values()),
      };
    }),
  );

  return NextResponse.json(
    {
      success: true,
      lastSyncedAt: syncResult.lastSyncedAt,
      feedStatus: syncResult.feedStatus,
      advisories: merged,
    },
    { status: 200 },
  );
}
