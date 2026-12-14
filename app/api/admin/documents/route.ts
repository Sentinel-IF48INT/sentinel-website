/**
 * SENTINEL — Admin Required Documents CRUD API
 *
 * POST   /api/admin/documents -> Upsert a country entry document requirement (ADMINISTRATOR only)
 * DELETE /api/admin/documents?slug=...&id=... -> Remove a custom document override (ADMINISTRATOR only)
 */

import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { getPool } from "@/lib/db";
import { getDemoStore, type DemoDocumentRecord } from "@/lib/demo-store";
import {
  findCatalogEntry,
  type RequiredDocumentItem,
} from "@/lib/destination-catalog";
import type { RiskLevel } from "@/lib/models";
import { validateSourceUrl } from "@/lib/source-validator";

const VALID_CATEGORIES = new Set<RequiredDocumentItem["category"]>([
  "Identity",
  "Visa & Permit",
  "Health & Insurance",
  "Diplomatic & Travel",
]);

export async function POST(request: NextRequest) {
  const auth = requireAdminSession(request);
  if (!auth.ok) return auth.response;

  let body: {
    countrySlug?: unknown;
    id?: unknown;
    label?: unknown;
    category?: unknown;
    mandatory?: unknown;
    minRiskLevel?: unknown;
    note?: unknown;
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

  const label = typeof body.label === "string" ? body.label.trim() : "";
  if (!label || label.length > 200) {
    return NextResponse.json(
      { success: false, error: "Document label is required (max 200 chars)." },
      { status: 400 },
    );
  }

  const category =
    typeof body.category === "string" &&
    VALID_CATEGORIES.has(body.category as RequiredDocumentItem["category"])
      ? (body.category as RequiredDocumentItem["category"])
      : "Visa & Permit";
  const mandatory = body.mandatory !== false;
  const rawMinRisk = Number(body.minRiskLevel ?? 1);
  const minRiskLevel: RiskLevel = [1, 2, 3, 4].includes(rawMinRisk)
    ? (rawMinRisk as RiskLevel)
    : 1;
  const note =
    typeof body.note === "string" && body.note.trim()
      ? body.note.trim().slice(0, 400)
      : undefined;

  const rawSourceUrl =
    typeof body.sourceUrl === "string" ? body.sourceUrl.trim() : "";
  const urlCheck = validateSourceUrl(rawSourceUrl);
  if (!urlCheck.valid) {
    return NextResponse.json(
      { success: false, error: urlCheck.error ?? "A valid official sourceUrl is required." },
      { status: 400 },
    );
  }

  const docKey =
    typeof body.id === "string" && body.id.trim()
      ? body.id.trim().slice(0, 80)
      : `${entry.slug}-doc-${Date.now()}`;
  const verifiedAt = new Date().toISOString();
  const pool = getPool();

  if (pool) {
    try {
      await pool.query(
        `INSERT INTO RequiredDocument (destination_country_id, doc_key, label, category, mandatory, min_risk_level, note, source_url, verified_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (destination_country_id, doc_key)
         DO UPDATE SET label = EXCLUDED.label, category = EXCLUDED.category, mandatory = EXCLUDED.mandatory,
                       min_risk_level = EXCLUDED.min_risk_level, note = EXCLUDED.note,
                       source_url = EXCLUDED.source_url, verified_at = EXCLUDED.verified_at;`,
        [
          entry.countryId,
          docKey,
          label,
          category,
          mandatory,
          minRiskLevel,
          note ?? null,
          urlCheck.normalizedUrl,
          verifiedAt,
        ],
      );
      return NextResponse.json(
        {
          success: true,
          dataSource: "postgresql",
          document: {
            id: docKey,
            label,
            category,
            mandatory,
            minRiskLevel,
            note,
            sourceUrl: urlCheck.normalizedUrl,
            verifiedAt,
          },
        },
        { status: 201 },
      );
    } catch (err) {
      console.error("[AdminDocuments POST] PostgreSQL failed:", err);
      return NextResponse.json(
        { success: false, error: "Admin documents service unavailable." },
        { status: 503 },
      );
    }
  }

  const store = getDemoStore();
  const existing = store.documentOverrides.get(entry.slug) ?? [];
  const doc: DemoDocumentRecord = {
    slug: entry.slug,
    id: docKey,
    label,
    category,
    mandatory,
    minRiskLevel,
    note,
    sourceUrl: urlCheck.normalizedUrl,
    verifiedAt,
  };
  store.documentOverrides.set(entry.slug, [
    doc,
    ...existing.filter((d) => d.id !== docKey),
  ]);

  return NextResponse.json(
    { success: true, dataSource: "demo-seed", document: doc },
    { status: 201 },
  );
}

export async function DELETE(request: NextRequest) {
  const auth = requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const slug = request.nextUrl.searchParams.get("slug") ?? "";
  const docId = request.nextUrl.searchParams.get("id") ?? "";
  const entry = findCatalogEntry(slug);
  if (!entry || !docId) {
    return NextResponse.json(
      { success: false, error: "Valid slug and document id are required." },
      { status: 400 },
    );
  }

  const pool = getPool();
  if (pool) {
    try {
      await pool.query(
        `DELETE FROM RequiredDocument WHERE destination_country_id = $1 AND doc_key = $2;`,
        [entry.countryId, docId],
      );
      return NextResponse.json({ success: true, id: docId }, { status: 200 });
    } catch (err) {
      console.error("[AdminDocuments DELETE] PostgreSQL failed:", err);
      return NextResponse.json(
        { success: false, error: "Admin documents service unavailable." },
        { status: 503 },
      );
    }
  }

  const store = getDemoStore();
  const existing = store.documentOverrides.get(entry.slug) ?? [];
  store.documentOverrides.set(
    entry.slug,
    existing.filter((d) => d.id !== docId),
  );
  return NextResponse.json({ success: true, id: docId }, { status: 200 });
}
