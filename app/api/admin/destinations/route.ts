/**
 * SENTINEL — Admin Destination Risk Override API Route Handler
 *
 * GET   /api/admin/destinations -> list current risk overrides (public read for initial sync)
 * PATCH /api/admin/destinations -> update a whitelisted destination's riskLevel + rationale (ADMINISTRATOR only)
 */

import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { getPool } from "@/lib/db";
import { getDemoStore } from "@/lib/demo-store";
import { findCatalogEntry } from "@/lib/destination-catalog";
import { DestinationController } from "@/lib/destination-service";
import { RiskCategory, type RiskLevel } from "@/lib/models";
import { validateSourceUrl } from "@/lib/source-validator";

function riskLevelToCategory(level: RiskLevel): RiskCategory {
  if (level === 1) return RiskCategory.LOW;
  if (level === 4) return RiskCategory.CRITICAL;
  return RiskCategory.ELEVATED;
}

export async function GET() {
  const result = await DestinationController.listDestinations();
  return NextResponse.json(
    { success: true, dataSource: result.dataSource, overrides: result.overrides },
    { status: 200 },
  );
}

export async function PATCH(request: NextRequest) {
  const auth = requireAdminSession(request);
  if (!auth.ok) return auth.response;

  let body: {
    countrySlug?: unknown;
    riskLevel?: unknown;
    rationale?: unknown;
    sourceUrl?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const slugInput =
    typeof body.countrySlug === "string" ? body.countrySlug.trim() : "";
  const entry = findCatalogEntry(slugInput);
  if (!entry) {
    return NextResponse.json(
      { success: false, error: "Destination not found in curated WNI whitelist." },
      { status: 404 },
    );
  }

  const rawLevel = Number(body.riskLevel);
  if (![1, 2, 3, 4].includes(rawLevel)) {
    return NextResponse.json(
      { success: false, error: "riskLevel must be 1, 2, 3, or 4." },
      { status: 400 },
    );
  }

  const rationale =
    typeof body.rationale === "string" && body.rationale.trim().length > 0
      ? body.rationale.trim().slice(0, 400)
      : `Administrator verified Level ${rawLevel} assessment.`;

  let normalizedSourceUrl: string | undefined;
  if (typeof body.sourceUrl === "string" && body.sourceUrl.trim().length > 0) {
    const check = validateSourceUrl(body.sourceUrl);
    if (!check.valid) {
      return NextResponse.json(
        { success: false, error: check.error ?? "Invalid sourceUrl." },
        { status: 400 },
      );
    }
    normalizedSourceUrl = check.normalizedUrl;
  }

  const riskLevel = rawLevel as RiskLevel;
  const riskCategory = riskLevelToCategory(riskLevel);
  const updatedAt = new Date().toISOString();
  const pool = getPool();

  if (pool) {
    try {
      await pool.query(
        `UPDATE Destination
         SET risk_category = $1, risk_level = $2, risk_rationale = $3, last_evaluated_at = $4
         WHERE country_id = $5;`,
        [riskCategory, riskLevel, rationale, updatedAt, entry.countryId],
      );
      await pool.query(
        `UPDATE SafetyAlert SET risk_level = $1 WHERE destination_country_id = $2 AND is_active = TRUE;`,
        [riskLevel, entry.countryId],
      );
      return NextResponse.json(
        {
          success: true,
          dataSource: "postgresql",
          slug: entry.slug,
          riskLevel,
          riskCategory,
          rationale,
          sourceUrl: normalizedSourceUrl,
          updatedAt,
        },
        { status: 200 },
      );
    } catch (err) {
      console.error("[AdminDestinations PATCH] PostgreSQL failed:", err);
      return NextResponse.json(
        { success: false, error: "Admin destination service unavailable." },
        { status: 503 },
      );
    }
  }

  getDemoStore().riskOverrides.set(entry.slug, {
    riskLevel,
    riskCategory,
    rationale,
    sourceUrl: normalizedSourceUrl,
    updatedAt,
  });

  return NextResponse.json(
    {
      success: true,
      dataSource: "demo-seed",
      slug: entry.slug,
      riskLevel,
      riskCategory,
      rationale,
      sourceUrl: normalizedSourceUrl,
      updatedAt,
    },
    { status: 200 },
  );
}
