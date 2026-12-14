/**
 * SENTINEL — Admin Diplomatic Protection (KBRI/KJRI) API
 *
 * PATCH /api/admin/embassies -> Verify or update KBRI/KJRI contact details (ADMINISTRATOR only)
 */

import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { getPool } from "@/lib/db";
import { getDemoStore } from "@/lib/demo-store";
import { findCatalogEntry } from "@/lib/destination-catalog";
import { validateSourceUrl } from "@/lib/source-validator";

export async function PATCH(request: NextRequest) {
  const auth = requireAdminSession(request);
  if (!auth.ok) return auth.response;

  let body: {
    countrySlug?: unknown;
    missionName?: unknown;
    address?: unknown;
    hotline?: unknown;
    localEmergency?: unknown;
    email?: unknown;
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

  const missionName =
    typeof body.missionName === "string" && body.missionName.trim()
      ? body.missionName.trim().slice(0, 200)
      : entry.embassy.missionName;
  const address =
    typeof body.address === "string" && body.address.trim()
      ? body.address.trim().slice(0, 300)
      : entry.embassy.address;
  const hotline =
    typeof body.hotline === "string" && body.hotline.trim()
      ? body.hotline.trim().slice(0, 80)
      : entry.embassy.hotline;
  const localEmergency =
    typeof body.localEmergency === "string" && body.localEmergency.trim()
      ? body.localEmergency.trim().slice(0, 150)
      : entry.embassy.localEmergency;
  const email =
    typeof body.email === "string" && body.email.trim()
      ? body.email.trim().slice(0, 254)
      : entry.embassy.email;
  const rawSourceUrl =
    typeof body.sourceUrl === "string" && body.sourceUrl.trim()
      ? body.sourceUrl.trim()
      : entry.embassy.sourceUrl;

  const urlCheck = validateSourceUrl(rawSourceUrl);
  if (!urlCheck.valid) {
    return NextResponse.json(
      { success: false, error: urlCheck.error ?? "Invalid embassy sourceUrl." },
      { status: 400 },
    );
  }

  const verifiedAt = new Date().toISOString();
  const pool = getPool();

  if (pool) {
    try {
      await pool.query(
        `UPDATE EmergencyContact
         SET mission_name = $1, address = $2, hotline = $3, local_emergency = $4, email = $5, source_url = $6, verified_at = $7
         WHERE destination_country_id = $8;`,
        [
          missionName,
          address,
          hotline,
          localEmergency,
          email,
          urlCheck.normalizedUrl,
          verifiedAt,
          entry.countryId,
        ],
      );
      return NextResponse.json(
        {
          success: true,
          dataSource: "postgresql",
          embassy: {
            missionName,
            address,
            hotline,
            localEmergency,
            email,
            sourceUrl: urlCheck.normalizedUrl,
            verifiedAt,
          },
        },
        { status: 200 },
      );
    } catch (err) {
      console.error("[AdminEmbassies PATCH] PostgreSQL failed:", err);
      return NextResponse.json(
        { success: false, error: "Admin embassy service unavailable." },
        { status: 503 },
      );
    }
  }

  const updated = {
    slug: entry.slug,
    missionName,
    address,
    hotline,
    localEmergency,
    email,
    sourceUrl: urlCheck.normalizedUrl,
    verifiedAt,
  };
  getDemoStore().embassyOverrides.set(entry.slug, updated);

  return NextResponse.json(
    { success: true, dataSource: "demo-seed", embassy: updated },
    { status: 200 },
  );
}
