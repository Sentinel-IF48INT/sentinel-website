import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST as loginPOST } from "@/app/api/auth/login/route";
import { GET as destGET } from "@/app/api/destinations/route";
import { PATCH as destPATCH } from "@/app/api/admin/destinations/route";
import {
  POST as bulletinsPOST,
  DELETE as bulletinsDELETE,
} from "@/app/api/admin/bulletins/route";
import { PATCH as embassiesPATCH } from "@/app/api/admin/embassies/route";
import {
  POST as documentsPOST,
  DELETE as documentsDELETE,
} from "@/app/api/admin/documents/route";
import { SESSION_COOKIE_NAME } from "@/lib/session";

function extractCookie(res: Response): string {
  const raw = res.headers.get("set-cookie") ?? "";
  const match = raw.match(new RegExp(`${SESSION_COOKIE_NAME}=([^;]+)`));
  return match?.[1] ?? "";
}

async function loginAs(email: string): Promise<string> {
  const res = await loginPOST(
    new NextRequest("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: "Sentinel@2026" }),
    }),
  );
  return extractCookie(res);
}

describe("Admin Verification CRUD & Server-Driven Provenance Integration Tests", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    globalThis.__sentinelAdvisoryCache = undefined;
    globalThis.__sentinelDemoStore = undefined;
  });

  it("allows Admin to verify bulletins, embassies, documents, and risk rationale and reflects them in GET /api/destinations", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Offline test mode")),
    );

    const travToken = await loginAs("raka.pratama@email.com");
    const adminToken = await loginAs("dimas.handoko@email.com");

    // Traveler RBAC check on new endpoints
    const unauthEmbassy = await embassiesPATCH(
      new NextRequest("http://localhost:3000/api/admin/embassies", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          cookie: `${SESSION_COOKIE_NAME}=${travToken}`,
        },
        body: JSON.stringify({ countrySlug: "mys", hotline: "+60-123" }),
      }),
    );
    expect(unauthEmbassy.status).toBe(403);

    // 1. Admin overrides risk level to L3 with rationale -> should trigger Lapor Diri document
    const riskRes = await destPATCH(
      new NextRequest("http://localhost:3000/api/admin/destinations", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          cookie: `${SESSION_COOKIE_NAME}=${adminToken}`,
        },
        body: JSON.stringify({
          countrySlug: "mys",
          riskLevel: 3,
          rationale: "Kemlu RI verified seasonal maritime alert in Sabah.",
        }),
      }),
    );
    expect(riskRes.status).toBe(200);

    // 2. Admin publishes a verified safety bulletin with sourceUrl
    const bulRes = await bulletinsPOST(
      new NextRequest("http://localhost:3000/api/admin/bulletins", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: `${SESSION_COOKIE_NAME}=${adminToken}`,
        },
        body: JSON.stringify({
          countrySlug: "mys",
          riskLevel: 3,
          title: "KBRI Kuala Lumpur Verified Maritime Notice",
          detail: "Carry valid passport and register via Peduli WNI.",
          sourceName: "KBRI Kuala Lumpur",
          sourceUrl: "https://kemlu.go.id/kualalumpur",
        }),
      }),
    );
    expect(bulRes.status).toBe(201);
    const bulBody = await bulRes.json();

    // 3. Admin updates diplomatic protection contact
    const embRes = await embassiesPATCH(
      new NextRequest("http://localhost:3000/api/admin/embassies", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          cookie: `${SESSION_COOKIE_NAME}=${adminToken}`,
        },
        body: JSON.stringify({
          countrySlug: "mys",
          hotline: "+60-3-2116-4099 (Verified 24/7)",
          sourceUrl: "https://kemlu.go.id/kualalumpur",
        }),
      }),
    );
    expect(embRes.status).toBe(200);

    // 4. Admin adds a verified required document
    const docRes = await documentsPOST(
      new NextRequest("http://localhost:3000/api/admin/documents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: `${SESSION_COOKIE_NAME}=${adminToken}`,
        },
        body: JSON.stringify({
          countrySlug: "mys",
          id: "mys-custom-permit",
          label: "Sabah Maritime Entry Clearance",
          category: "Diplomatic & Travel",
          mandatory: true,
          minRiskLevel: 3,
          note: "Required for eastern coastal districts.",
          sourceUrl: "https://kemlu.go.id/kualalumpur",
        }),
      }),
    );
    expect(docRes.status).toBe(201);

    // Verify GET /api/destinations?q=Malaysia returns all verified updates
    const searchRes = await destGET(
      new NextRequest("http://localhost:3000/api/destinations?q=Malaysia"),
    );
    expect(searchRes.status).toBe(200);
    const searchBody = await searchRes.json();
    const profile = searchBody.profile;

    expect(profile.riskLevel).toBe(3);
    expect(profile.riskRationale).toContain("Kemlu RI verified");
    expect(profile.activeAlerts.some((a: { sourceUrl?: string }) => a.sourceUrl === "https://kemlu.go.id/kualalumpur")).toBe(true);
    expect(profile.embassy.hotline).toContain("Verified 24/7");
    expect(profile.embassy.verifiedAt).toBeTruthy();
    expect(profile.requiredDocuments.some((d: { id: string }) => d.id === "mys-lapor-diri")).toBe(true);
    expect(profile.requiredDocuments.some((d: { id: string }) => d.id === "mys-custom-permit")).toBe(true);

    // Cleanup delete bulletin & document
    const delBul = await bulletinsDELETE(
      new NextRequest(
        `http://localhost:3000/api/admin/bulletins?slug=mys&alertId=${bulBody.bulletin.alertId}`,
        {
          method: "DELETE",
          headers: { cookie: `${SESSION_COOKIE_NAME}=${adminToken}` },
        },
      ),
    );
    expect(delBul.status).toBe(200);

    const delDoc = await documentsDELETE(
      new NextRequest(
        "http://localhost:3000/api/admin/documents?slug=mys&id=mys-custom-permit",
        {
          method: "DELETE",
          headers: { cookie: `${SESSION_COOKIE_NAME}=${adminToken}` },
        },
      ),
    );
    expect(delDoc.status).toBe(200);
  });
});
