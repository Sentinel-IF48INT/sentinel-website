/**
 * SENTINEL — Admin Verification Sources API
 *
 * POST   /api/admin/sources -> Add a verified source (ADMINISTRATOR only)
 * DELETE /api/admin/sources?slug=...&id=... -> Remove an admin source (ADMINISTRATOR only)
 */

import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { getPool } from "@/lib/db";
import { getDemoStore } from "@/lib/demo-store";
import { findCatalogEntry } from "@/lib/destination-catalog";
import {
  normalizeSourceScope,
  validateSourceUrl,
  verifySourceReachability,
} from "@/lib/source-validator";

export async function POST(request: NextRequest) {
  const auth = requireAdminSession(request);
  if (!auth.ok) return auth.response;

  let body: {
    countrySlug?: unknown;
    name?: unknown;
    url?: unknown;
    scope?: unknown;
    summary?: unknown;
    allowSecondary?: unknown;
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

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const rawUrl = typeof body.url === "string" ? body.url.trim() : "";
  const scope = normalizeSourceScope(body.scope);
  const summary =
    typeof body.summary === "string" && body.summary.trim().length > 0
      ? body.summary.trim().slice(0, 300)
      : undefined;

  if (!name || name.length > 150) {
    return NextResponse.json(
      { success: false, error: "Source name is required (max 150 characters)." },
      { status: 400 },
    );
  }

  if (!rawUrl || rawUrl.length > 500) {
    return NextResponse.json(
      { success: false, error: "A valid http(s):// source URL is required (max 500 chars)." },
      { status: 400 },
    );
  }

  const urlCheck = validateSourceUrl(rawUrl, {
    allowSecondary: body.allowSecondary !== false,
  });
  if (!urlCheck.valid) {
    return NextResponse.json(
      { success: false, error: urlCheck.error ?? "Invalid source URL." },
      { status: 400 },
    );
  }

  const reachability = await verifySourceReachability(urlCheck.normalizedUrl);
  const nowIso = reachability.verifiedAt;
  const pool = getPool();

  if (pool) {
    try {
      const inserted = await pool.query<{ source_id: number }>(
        `INSERT INTO AdvisorySource (destination_country_id, source_name, source_url, source_origin, scope, summary, http_status, published_at, verified_at, updated_at)
         VALUES ($1, $2, $3, 'ADMIN', $4, $5, $6, $7, $7, $7)
         RETURNING source_id;`,
        [
          entry.countryId,
          name,
          urlCheck.normalizedUrl,
          scope,
          summary ?? null,
          reachability.httpStatus,
          nowIso,
        ],
      );
      return NextResponse.json(
        {
          success: true,
          dataSource: "postgresql",
          source: {
            id: `db-${inserted.rows[0].source_id}`,
            name,
            url: urlCheck.normalizedUrl,
            origin: "ADMIN",
            scope,
            summary,
            authorityTier: urlCheck.authorityTier,
            httpStatus: reachability.httpStatus,
            publishedAt: nowIso,
            verifiedAt: nowIso,
            fetchedAt: nowIso,
          },
        },
        { status: 201 },
      );
    } catch (err) {
      console.error("[AdminSources POST] PostgreSQL failed:", err);
      return NextResponse.json(
        { success: false, error: "Admin sources service unavailable." },
        { status: 503 },
      );
    }
  }

  const store = getDemoStore();
  const existing = store.customSources.get(entry.slug) ?? [];
  const newSource = {
    id: `admin-${Date.now()}`,
    slug: entry.slug,
    name,
    url: urlCheck.normalizedUrl,
    origin: "ADMIN" as const,
    scope,
    summary,
    authorityTier: urlCheck.authorityTier,
    httpStatus: reachability.httpStatus,
    publishedAt: nowIso,
    verifiedAt: nowIso,
    fetchedAt: nowIso,
  };
  store.customSources.set(entry.slug, [newSource, ...existing]);

  return NextResponse.json(
    { success: true, dataSource: "demo-seed", source: newSource },
    { status: 201 },
  );
}

export async function DELETE(request: NextRequest) {
  const auth = requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const slug = request.nextUrl.searchParams.get("slug") ?? "";
  const id = request.nextUrl.searchParams.get("id") ?? "";
  const entry = findCatalogEntry(slug);
  if (!entry || !id) {
    return NextResponse.json(
      { success: false, error: "Valid country slug and source id are required." },
      { status: 400 },
    );
  }

  const pool = getPool();
  if (pool && id.startsWith("db-")) {
    const numericId = Number(id.replace("db-", ""));
    try {
      await pool.query(
        `DELETE FROM AdvisorySource WHERE source_id = $1 AND destination_country_id = $2;`,
        [numericId, entry.countryId],
      );
      return NextResponse.json({ success: true, id }, { status: 200 });
    } catch (err) {
      console.error("[AdminSources DELETE] PostgreSQL failed:", err);
      return NextResponse.json(
        { success: false, error: "Admin sources service unavailable." },
        { status: 503 },
      );
    }
  }

  const store = getDemoStore();
  const existing = store.customSources.get(entry.slug) ?? [];
  store.customSources.set(
    entry.slug,
    existing.filter((s) => s.id !== id),
  );
  return NextResponse.json({ success: true, id }, { status: 200 });
}
