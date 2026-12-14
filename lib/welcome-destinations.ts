import type { WelcomeDestinationOption } from "@/components/onboarding/welcome-modal";
import { DESTINATION_CATALOG } from "@/lib/destination-catalog";

export const WELCOME_CURATED_DESTINATIONS: WelcomeDestinationOption[] =
  DESTINATION_CATALOG.map((entry) => ({
    id: entry.slug,
    iso: entry.iso2,
    nameEn: entry.countryName,
    nameId: entry.nameId,
    riskLevel: entry.riskLevel,
    capital: entry.capital,
    region: entry.region,
    lng: entry.lng,
    lat: entry.lat,
    aliases: entry.aliases,
  }));
