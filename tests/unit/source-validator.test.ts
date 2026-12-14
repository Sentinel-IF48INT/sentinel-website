import { describe, expect, it } from "vitest";
import {
  classifyAuthorityTier,
  normalizeSourceScope,
  validateSourceUrl,
} from "@/lib/source-validator";
import {
  DESTINATION_CATALOG,
  getRequiredDocumentsForCountry,
} from "@/lib/destination-catalog";
import {
  mapCanadaStateToRiskLevel,
  mapUkFcdoStatusToRiskLevel,
} from "@/lib/advisory-sync";

describe("Source Validator & Catalog Invariants", () => {
  it("classifies official government, multilateral, and secondary domains", () => {
    expect(classifyAuthorityTier("kemlu.go.id")).toBe("PRIMARY_OFFICIAL");
    expect(classifyAuthorityTier("travel.state.gov")).toBe("PRIMARY_OFFICIAL");
    expect(classifyAuthorityTier("www.gov.uk")).toBe("PRIMARY_OFFICIAL");
    expect(classifyAuthorityTier("www.gdacs.org")).toBe("MULTILATERAL");
    expect(classifyAuthorityTier("news.example.com")).toBe("SECONDARY");
  });

  it("blocks SSRF/local/non-http URLs and allows official https URLs", () => {
    expect(validateSourceUrl("http://127.0.0.1:8080/admin").valid).toBe(false);
    expect(validateSourceUrl("http://169.254.169.254/latest/meta-data").valid).toBe(false);
    expect(validateSourceUrl("http://localhost:3000/api").valid).toBe(false);
    expect(validateSourceUrl("javascript:alert(1)").valid).toBe(false);
    expect(validateSourceUrl("https://kemlu.go.id/tokyo", { allowSecondary: false }).valid).toBe(true);
    expect(validateSourceUrl("https://random-blog.example.com", { allowSecondary: false }).valid).toBe(false);
  });

  it("normalizes source verification scopes", () => {
    expect(normalizeSourceScope("consular")).toBe("CONSULAR");
    expect(normalizeSourceScope("RISK_LEVEL")).toBe("RISK_LEVEL");
    expect(normalizeSourceScope("unknown")).toBe("GENERAL");
  });

  it("maps Canada and UK FCDO advisory states to L1-L4", () => {
    expect(mapCanadaStateToRiskLevel(0)).toBe(1);
    expect(mapCanadaStateToRiskLevel(1)).toBe(2);
    expect(mapCanadaStateToRiskLevel(2)).toBe(3);
    expect(mapCanadaStateToRiskLevel(3)).toBe(4);
    expect(mapUkFcdoStatusToRiskLevel(["avoid_all_travel_to_whole_country"])).toBe(4);
    expect(mapUkFcdoStatusToRiskLevel(["avoid_all_but_essential_travel_to_parts"])).toBe(2);
    expect(mapUkFcdoStatusToRiskLevel([])).toBe(1);
  });

  it("exposes 20 curated WNI destinations and dynamically triggers Lapor Diri at L3/L4", () => {
    expect(DESTINATION_CATALOG).toHaveLength(20);
    const jpnL1 = getRequiredDocumentsForCountry("jpn", 1);
    expect(jpnL1.some((d) => d.id.endsWith("-lapor-diri"))).toBe(false);
    expect(jpnL1.every((d) => Boolean(d.sourceUrl))).toBe(true);

    const jpnL3 = getRequiredDocumentsForCountry("jpn", 3);
    expect(jpnL3.some((d) => d.id.endsWith("-lapor-diri"))).toBe(true);
  });
});
