/**
 * POST /api/admin/sync-advisories
 * Forces an immediate refresh from live government travel advisory APIs.
 * Requires ADMINISTRATOR session.
 */

import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { syncAllAdvisories } from "@/lib/advisory-sync";

export async function POST(request: NextRequest) {
  const auth = requireAdminSession(request);
  if (!auth.ok) return auth.response;

  const result = await syncAllAdvisories(true);
  return NextResponse.json(
    {
      success: true,
      lastSyncedAt: result.lastSyncedAt,
      feedStatus: result.feedStatus,
      count: Object.keys(result.overlays).length,
      advisories: result.overlays,
    },
    { status: 200 },
  );
}
