/**
 * POST /api/auth/forgot-password
 * Body:     { "email": string }
 * 200 OK:   { "success": true, "message": string, "dataSource": "postgresql" | "demo-seed", "demoResetUrl"?: string }
 * 400/503:  { "success": false, "error": string }
 */
import { NextResponse, type NextRequest } from "next/server";
import { AuthService } from "@/lib/auth-service";

export async function POST(request: NextRequest) {
  let body: { email?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const result = await AuthService.requestPasswordReset(
    body.email,
    request.nextUrl.origin,
  );

  if (!result.ok) {
    return NextResponse.json(
      { success: false, error: result.error },
      { status: result.status },
    );
  }

  return NextResponse.json(
    {
      success: true,
      message: result.message,
      dataSource: result.dataSource,
      ...(result.demoResetUrl ? { demoResetUrl: result.demoResetUrl } : {}),
    },
    { status: 200 },
  );
}
