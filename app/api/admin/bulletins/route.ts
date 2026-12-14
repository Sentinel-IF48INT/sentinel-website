/**
 * SENTINEL — Admin Safety Bulletins CRUD API
 *
 * POST   /api/admin/bulletins -> Publish a verified safety bulletin (ADMINISTRATOR only)
 * PATCH  /api/admin/bulletins -> Update or toggle active state of a bulletin (ADMINISTRATOR only)
 * DELETE /api/admin/bulletins?slug=...&alertId=... -> Deactivate/remove a bulletin (ADMINISTRATOR only)
 */

import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { getPool } from "@/lib/db";
import { getDemoStore, type DemoBulletinRecord } from "@/lib/demo-store";
import { findCatalogEntry } from "@/lib/destination-catalog";
import type { RiskLevel } from "@/lib/models";
import { validateSourceUrl } from "@/lib/source-validator";

function ensureDemoBulletinsSeeded(slug: string): DemoBulletinRecord[] {
  const store = getDemoStore();
  const existing = store.bulletinOverrides.get(slug);
  if (existing) return existing;

  const entry = findCatalogEntry(slug);
  if (!entry) return [];
  const seeded: DemoBulletinRecord[] = [
    {
      id: `${slug}-${entry.alert.alertId}`,
      alertId: entry.alert.alertId,
      slug: entry.slug,
      riskLevel: entry.riskLevel,
      title: entry.alert.title,
      detail: entry.alert.detail,
      isActive: true,
      sourceName: entry.alert.sourceName,
      sourceUrl: entry.alert.sourceUrl,
      publishedAt: entry.alert.date,
      verifiedAt: entry.alert.verifiedAt,
    },
  ];
  store.bulletinOverrides.set(slug, seeded);
  return seeded;
}

export async function POST(request: NextRequest) {
  const auth = requireAdminSession(request);
  if (!auth.ok) return auth.response;

  let body: {
    countrySlug?: unknown;
    riskLevel?: unknown;
    title?: unknown;
    detail?: unknown;
    sourceName?: unknown;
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

  const rawLevel = Number(body.riskLevel ?? entry.riskLevel);
  if (![1, 2, 3, 4].includes(rawLevel)) {
    return NextResponse.json(
      { success: false, error: "riskLevel must be 1, 2, 3, or 4." },
      { status: 400 },
    );
  }
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const detail = typeof body.detail === "string" ? body.detail.trim() : "";
  const sourceName =
    typeof body.sourceName === "string" && body.sourceName.trim()
      ? body.sourceName.trim().slice(0, 150)
      : "Kemlu RI / Admin Verified";
  const rawUrl = typeof body.sourceUrl === "string" ? body.sourceUrl.trim() : "";

  if (!title || title.length > 200 || !detail) {
    return NextResponse.json(
      { success: false, error: "Title (max 200 chars) and detail are required." },
      { status: 400 },
    );
  }
  const urlCheck = validateSourceUrl(rawUrl);
  if (!urlCheck.valid) {
    return NextResponse.json(
      { success: false, error: urlCheck.error ?? "A valid sourceUrl is required." },
      { status: 400 },
    );
  }

  const nowIso = new Date().toISOString();
  const riskLevel = rawLevel as RiskLevel;
  const pool = getPool();

  if (pool) {
    try {
      const inserted = await pool.query<{ alert_id: number }>(
        `INSERT INTO SafetyAlert (destination_country_id, risk_level, title, detail, is_active, source_name, source_url, published_at, verified_at, updated_by)
         VALUES ($1, $2, $3, $4, TRUE, $5, $6, $7, $7, $8)
         RETURNING alert_id;`,
        [
          entry.countryId,
          riskLevel,
          title,
          detail,
          sourceName,
          urlCheck.normalizedUrl,
          nowIso,
          auth.session.user.userId,
        ],
      );
      const alertId = inserted.rows[0].alert_id;
      return NextResponse.json(
        {
          success: true,
          dataSource: "postgresql",
          bulletin: {
            id: `${entry.slug}-${alertId}`,
            alertId,
            riskLevel,
            severity:
              riskLevel >= 4 ? "CRITICAL" : riskLevel >= 2 ? "WARNING" : "INFO",
            title,
            date: nowIso.slice(0, 10),
            detail,
            sourceName,
            sourceUrl: urlCheck.normalizedUrl,
            publishedAt: nowIso,
            verifiedAt: nowIso,
          },
        },
        { status: 201 },
      );
    } catch (err) {
      console.error("[AdminBulletins POST] PostgreSQL failed:", err);
      return NextResponse.json(
        { success: false, error: "Admin bulletin service unavailable." },
        { status: 503 },
      );
    }
  }

  const store = getDemoStore();
  const list = ensureDemoBulletinsSeeded(entry.slug);
  const alertId = store.nextBulletinId++;
  const created: DemoBulletinRecord = {
    id: `${entry.slug}-${alertId}`,
    alertId,
    slug: entry.slug,
    riskLevel,
    title,
    detail,
    isActive: true,
    sourceName,
    sourceUrl: urlCheck.normalizedUrl,
    publishedAt: nowIso,
    verifiedAt: nowIso,
  };
  store.bulletinOverrides.set(entry.slug, [created, ...list]);

  return NextResponse.json(
    {
      success: true,
      dataSource: "demo-seed",
      bulletin: {
        ...created,
        severity:
          riskLevel >= 4 ? "CRITICAL" : riskLevel >= 2 ? "WARNING" : "INFO",
        date: nowIso.slice(0, 10),
      },
    },
    { status: 201 },
  );
}

export async function DELETE(request: NextRequest) {
  const auth = requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const slug = request.nextUrl.searchParams.get("slug") ?? "";
  const alertIdParam = request.nextUrl.searchParams.get("alertId") ?? "";
  const entry = findCatalogEntry(slug);
  const alertId = Number(alertIdParam);
  if (!entry || !Number.isFinite(alertId) || alertId <= 0) {
    return NextResponse.json(
      { success: false, error: "Valid slug and alertId are required." },
      { status: 400 },
    );
  }

  const pool = getPool();
  if (pool) {
    try {
      await pool.query(
        `UPDATE SafetyAlert SET is_active = FALSE WHERE alert_id = $1 AND destination_country_id = $2;`,
        [alertId, entry.countryId],
      );
      return NextResponse.json({ success: true, alertId }, { status: 200 });
    } catch (err) {
      console.error("[AdminBulletins DELETE] PostgreSQL failed:", err);
      return NextResponse.json(
        { success: false, error: "Admin bulletin service unavailable." },
        { status: 503 },
      );
    }
  }

  const list = ensureDemoBulletinsSeeded(entry.slug);
  getDemoStore().bulletinOverrides.set(
    entry.slug,
    list.map((b) => (b.alertId === alertId ? { ...b, isActive: false } : b)),
  );
  return NextResponse.json({ success: true, alertId }, { status: 200 });
}
