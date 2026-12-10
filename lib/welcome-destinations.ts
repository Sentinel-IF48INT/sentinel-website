import type { WelcomeDestinationOption } from "@/components/onboarding/welcome-modal";

export const WELCOME_CURATED_DESTINATIONS: WelcomeDestinationOption[] = [
  { id: "jpn", iso: "JP", nameEn: "Japan", nameId: "Jepang", riskLevel: 1, capital: "Tokyo", region: "East Asia", lng: 139.6917, lat: 35.6895, aliases: ["japan", "jepang", "nihon"] },
  { id: "che", iso: "CH", nameEn: "Switzerland", nameId: "Swiss", riskLevel: 1, capital: "Bern", region: "Western Europe", lng: 7.4474, lat: 46.948, aliases: ["switzerland", "swiss"] },
  { id: "sgp", iso: "SG", nameEn: "Singapore", nameId: "Singapura", riskLevel: 1, capital: "Singapore", region: "Southeast Asia", lng: 103.8198, lat: 1.3521, aliases: ["singapore", "singapura"] },
  { id: "aus", iso: "AU", nameEn: "Australia", nameId: "Australia", riskLevel: 1, capital: "Canberra", region: "Oceania", lng: 149.13, lat: -35.2809, aliases: ["australia"] },
  { id: "nzl", iso: "NZ", nameEn: "New Zealand", nameId: "Selandia Baru", riskLevel: 1, capital: "Wellington", region: "Oceania", lng: 174.7762, lat: -41.2865, aliases: ["new zealand", "selandia baru"] },
  { id: "fra", iso: "FR", nameEn: "France", nameId: "Prancis", riskLevel: 2, capital: "Paris", region: "Western Europe", lng: 2.3522, lat: 48.8566, aliases: ["france", "prancis"] },
  { id: "tha", iso: "TH", nameEn: "Thailand", nameId: "Thailand", riskLevel: 2, capital: "Bangkok", region: "Southeast Asia", lng: 100.5018, lat: 13.7563, aliases: ["thailand"] },
  { id: "tur", iso: "TR", nameEn: "Turkey", nameId: "Turki", riskLevel: 2, capital: "Ankara", region: "West Asia", lng: 32.8597, lat: 39.9334, aliases: ["turkey", "turki", "turkiye"] },
  { id: "bra", iso: "BR", nameEn: "Brazil", nameId: "Brasil", riskLevel: 2, capital: "Brasilia", region: "South America", lng: -47.8825, lat: -15.7942, aliases: ["brazil", "brasil"] },
  { id: "egy", iso: "EG", nameEn: "Egypt", nameId: "Mesir", riskLevel: 2, capital: "Cairo", region: "North Africa", lng: 31.2357, lat: 30.0444, aliases: ["egypt", "mesir"] },
  { id: "mli", iso: "ML", nameEn: "Mali", nameId: "Mali", riskLevel: 4, capital: "Bamako", region: "West Africa", lng: -8.0029, lat: 12.6392, aliases: ["mali"] },
  { id: "hti", iso: "HT", nameEn: "Haiti", nameId: "Haiti", riskLevel: 4, capital: "Port-au-Prince", region: "Caribbean", lng: -72.3074, lat: 18.5944, aliases: ["haiti"] },
  { id: "syr", iso: "SY", nameEn: "Syria", nameId: "Suriah", riskLevel: 4, capital: "Damascus", region: "Middle East", lng: 36.2765, lat: 33.5138, aliases: ["syria", "suriah"] },
  { id: "yem", iso: "YE", nameEn: "Yemen", nameId: "Yaman", riskLevel: 4, capital: "Sanaa", region: "Middle East", lng: 44.191, lat: 15.3694, aliases: ["yemen", "yaman"] },
  { id: "som", iso: "SO", nameEn: "Somalia", nameId: "Somalia", riskLevel: 4, capital: "Mogadishu", region: "East Africa", lng: 45.3182, lat: 2.0469, aliases: ["somalia"] },
];
