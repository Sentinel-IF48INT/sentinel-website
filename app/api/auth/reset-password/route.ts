/**
 * POST /api/auth/reset-password
 * Body:     { "token": string, "password": string, "confirmPassword"?: string }
 * 200 OK:   { "success": true, "message": string, "dataSource": "postgresql" | "demo-seed" }
 * 400/503:  { "success": false, "error": string }
 */
import { NextResponse, type NextRequest } from "next/server";
import { AuthService } from "@/lib/auth-service";

export async function POST(request: NextRequest) {
  let body: {
    token?: unknown;
    password?: unknown;
    newPassword?: unknown;
    confirmPassword?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const result = await AuthService.resetPassword({
    token: body.token,
    password: body.password ?? body.newPassword,
    confirmPassword: body.confirmPassword,
  });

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
    },
    { status: 200 },
  );
}
