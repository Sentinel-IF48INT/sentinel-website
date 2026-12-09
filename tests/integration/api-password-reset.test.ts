import { beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { POST as forgotPOST } from "@/app/api/auth/forgot-password/route";
import { POST as resetPOST } from "@/app/api/auth/reset-password/route";
import { POST as loginPOST } from "@/app/api/auth/login/route";
import { AuthService } from "@/lib/auth-service";
import { getDemoStore } from "@/lib/demo-store";

describe("Forgot Password & Reset Password Integration Tests", () => {
  beforeEach(() => {
    // Reset in-memory demo store before each test so password mutations don't leak
    globalThis.__sentinelDemoStore = undefined;
  });

  it("returns enumeration-safe 200 responses for both unknown and existing emails", async () => {
    const unknownRes = await forgotPOST(
      new NextRequest("http://localhost:3000/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "nonexistent@email.com" }),
      }),
    );
    const knownRes = await forgotPOST(
      new NextRequest("http://localhost:3000/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "RAKA.PRATAMA@email.com" }),
      }),
    );

    const unknownBody = await unknownRes.json();
    const knownBody = await knownRes.json();

    expect(unknownRes.status).toBe(200);
    expect(knownRes.status).toBe(200);
    expect(unknownBody.success).toBe(true);
    expect(knownBody.success).toBe(true);
    expect(unknownBody.message).toBe(knownBody.message);
    expect(unknownBody.demoResetUrl).toBeUndefined();
    expect(knownBody.demoResetUrl).toMatch(/^\/reset-password\?token=[a-f0-9]{64}$/);
  });

  it("rejects weak or mismatched passwords during reset", async () => {
    const forgotRes = await forgotPOST(
      new NextRequest("http://localhost:3000/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "raka.pratama@email.com" }),
      }),
    );
    const { demoResetUrl } = await forgotRes.json();
    const token = new URL(demoResetUrl, "http://localhost:3000").searchParams.get("token")!;

    const weakRes = await resetPOST(
      new NextRequest("http://localhost:3000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          password: "weak",
          confirmPassword: "weak",
        }),
      }),
    );
    expect(weakRes.status).toBe(400);

    const mismatchRes = await resetPOST(
      new NextRequest("http://localhost:3000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          password: "NewSentinel@2026",
          confirmPassword: "Different@2026",
        }),
      }),
    );
    expect(mismatchRes.status).toBe(400);
  });

  it("resets password with valid token, prevents token reuse, and allows login with new password", async () => {
    const forgotRes = await forgotPOST(
      new NextRequest("http://localhost:3000/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "raka.pratama@email.com" }),
      }),
    );
    const { demoResetUrl } = await forgotRes.json();
    const token = new URL(demoResetUrl, "http://localhost:3000").searchParams.get("token")!;

    // Verify only SHA-256 hash is stored, never plaintext token
    const store = getDemoStore();
    expect(store.passwordResetTokens).toHaveLength(1);
    expect(store.passwordResetTokens[0].token_hash).toBe(
      AuthService.hashResetToken(token),
    );
    expect(store.passwordResetTokens[0].token_hash).not.toBe(token);

    // 1. Reset password successfully
    const resetRes = await resetPOST(
      new NextRequest("http://localhost:3000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          password: "NewSentinel@2026",
          confirmPassword: "NewSentinel@2026",
        }),
      }),
    );
    expect(resetRes.status).toBe(200);
    expect((await resetRes.json()).success).toBe(true);

    // 2. Reusing the same token must fail
    const reuseRes = await resetPOST(
      new NextRequest("http://localhost:3000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          password: "AnotherPass@2026",
          confirmPassword: "AnotherPass@2026",
        }),
      }),
    );
    expect(reuseRes.status).toBe(400);

    // 3. Old password no longer works
    const oldLoginRes = await loginPOST(
      new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "raka.pratama@email.com",
          password: "Sentinel@2026",
        }),
      }),
    );
    expect(oldLoginRes.status).toBe(401);

    // 4. New password logs in successfully
    const newLoginRes = await loginPOST(
      new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "raka.pratama@email.com",
          password: "NewSentinel@2026",
        }),
      }),
    );
    expect(newLoginRes.status).toBe(200);
    expect((await newLoginRes.json()).success).toBe(true);
  });

  it("rejects expired reset tokens", async () => {
    const forgotRes = await forgotPOST(
      new NextRequest("http://localhost:3000/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "raka.pratama@email.com" }),
      }),
    );
    const { demoResetUrl } = await forgotRes.json();
    const token = new URL(demoResetUrl, "http://localhost:3000").searchParams.get("token")!;

    // Expire the token in the store
    const store = getDemoStore();
    store.passwordResetTokens[0].expires_at = new Date(
      Date.now() - 60_000,
    ).toISOString();

    const expiredRes = await resetPOST(
      new NextRequest("http://localhost:3000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          password: "NewSentinel@2026",
          confirmPassword: "NewSentinel@2026",
        }),
      }),
    );
    expect(expiredRes.status).toBe(400);
    expect((await expiredRes.json()).success).toBe(false);
  });
});
