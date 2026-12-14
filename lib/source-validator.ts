/**
 * SENTINEL — Source Authority & SSRF-Safe URL Validation (server-only)
 */

export type SourceScope =
  | "RISK_LEVEL"
  | "BULLETIN"
  | "CONSULAR"
  | "DOCUMENTS"
  | "GENERAL";

export type AuthorityTier = "PRIMARY_OFFICIAL" | "MULTILATERAL" | "SECONDARY";

export interface SourceValidationResult {
  valid: boolean;
  normalizedUrl: string;
  authorityTier: AuthorityTier;
  hostname: string;
  error?: string;
}

export interface ReachabilityResult {
  reachable: boolean;
  httpStatus: number | null;
  verifiedAt: string;
}

const VALID_SCOPES = new Set<SourceScope>([
  "RISK_LEVEL",
  "BULLETIN",
  "CONSULAR",
  "DOCUMENTS",
  "GENERAL",
]);

const PRIMARY_DOMAIN_SUFFIXES = [
  ".go.id",
  ".gov",
  ".gov.uk",
  ".gov.au",
  ".gc.ca",
  ".gov.sg",
  ".govt.nz",
  ".gov.my",
  ".gov.tw",
  ".gov.hk",
  ".gov.vn",
  ".gov.ae",
  ".gov.sa",
  ".gov.tr",
  ".gov.eg",
  ".go.kr",
  ".go.jp",
  ".gouv.fr",
  ".bund.de",
  ".auswaertiges-amt.de",
  ".diplomatie.gouv.fr",
  ".smartraveller.gov.au",
  ".boca.gov.tw",
  ".immd.gov.hk",
  ".ica.gov.sg",
  ".imi.gov.my",
  ".immigration.go.th",
  ".mofa.go.jp",
  ".mofa.go.kr",
  ".mfa.gov.tr",
  ".visa.visitsaudi.com",
  ".icp.gov.ae",
];

const MULTILATERAL_DOMAINS = [
  "who.int",
  "un.org",
  "reliefweb.int",
  "gdacs.org",
  "iata.org",
  "iatatravelcentre.com",
  "schengenvisainfo.com",
];

export function normalizeSourceScope(raw: unknown): SourceScope {
  if (typeof raw === "string") {
    const upper = raw.trim().toUpperCase() as SourceScope;
    if (VALID_SCOPES.has(upper)) return upper;
  }
  return "GENERAL";
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower === "[::1]" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal")
  ) {
    return true;
  }
  // IPv4 literal check for private / loopback / link-local / metadata ranges
  const ipv4 = lower.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  return false;
}

export function classifyAuthorityTier(hostname: string): AuthorityTier {
  const lower = hostname.toLowerCase();
  if (
    PRIMARY_DOMAIN_SUFFIXES.some(
      (suffix) => lower === suffix.slice(1) || lower.endsWith(suffix),
    )
  ) {
    return "PRIMARY_OFFICIAL";
  }
  if (
    MULTILATERAL_DOMAINS.some(
      (domain) => lower === domain || lower.endsWith(`.${domain}`),
    )
  ) {
    return "MULTILATERAL";
  }
  return "SECONDARY";
}

export function validateSourceUrl(
  rawUrl: string,
  options: { allowSecondary?: boolean } = { allowSecondary: true },
): SourceValidationResult {
  const trimmed = rawUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      normalizedUrl: trimmed,
      authorityTier: "SECONDARY",
      hostname: "",
      error: "A valid http(s):// source URL is required.",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      valid: false,
      normalizedUrl: trimmed,
      authorityTier: "SECONDARY",
      hostname: parsed.hostname,
      error: "Only http:// or https:// source URLs are permitted.",
    };
  }

  if (!parsed.hostname || isPrivateOrLocalHostname(parsed.hostname)) {
    return {
      valid: false,
      normalizedUrl: trimmed,
      authorityTier: "SECONDARY",
      hostname: parsed.hostname,
      error: "Local, loopback, and private network URLs are not allowed.",
    };
  }

  const authorityTier = classifyAuthorityTier(parsed.hostname);
  if (options.allowSecondary === false && authorityTier === "SECONDARY") {
    return {
      valid: false,
      normalizedUrl: parsed.toString(),
      authorityTier,
      hostname: parsed.hostname,
      error:
        "URL domain is not in the official government or multilateral allowlist.",
    };
  }

  return {
    valid: true,
    normalizedUrl: parsed.toString(),
    authorityTier,
    hostname: parsed.hostname,
  };
}

export async function verifySourceReachability(
  url: string,
  timeoutMs = 3500,
): Promise<ReachabilityResult> {
  const verifiedAt = new Date().toISOString();
  try {
    let res = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "follow",
    });
    if (res.status === 405 || res.status === 501) {
      res = await fetch(url, {
        method: "GET",
        signal: AbortSignal.timeout(timeoutMs),
        redirect: "follow",
      });
    }
    return {
      reachable: res.ok || (res.status >= 300 && res.status < 400),
      httpStatus: res.status,
      verifiedAt,
    };
  } catch {
    return {
      reachable: false,
      httpStatus: null,
      verifiedAt,
    };
  }
}
