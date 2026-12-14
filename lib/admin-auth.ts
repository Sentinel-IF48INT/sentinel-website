/**
 * SENTINEL — Shared Administrator Session Guard (server-only)
 */

import { NextResponse, type NextRequest } from "next/server";
import { UserRole } from "./models";
import { getSessionFromRequest } from "./session";

export function requireAdminSession(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 },
      ),
    };
  }
  if (session.user.role !== UserRole.ADMINISTRATOR) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { success: false, error: "Administrator privileges required." },
        { status: 403 },
      ),
    };
  }
  return { ok: true as const, session };
}
