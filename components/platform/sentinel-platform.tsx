// app/page.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Map,
  type MapProjectionType,
  type MapRef,
} from "@/components/ui/mapcn-marker-content";
import { RiskClusterLayer } from "@/components/ui/sentinel-globe-layers";
import {
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Search,
  RotateCcw,
  Bookmark,
  PhoneCall,
  Building2,
  UserCheck,
  RefreshCw,
  Globe,
  Compass,
  LogIn,
  LogOut,
  CheckCircle2,
  ExternalLink,
  Clock,
  Plus,
  Minus,
  Trash2,
  Info,
  X,
} from "lucide-react";
import LoginModal, { type SessionUser } from "@/components/auth/login-modal";
import DocumentChecklist from "@/components/destination/document-checklist";
import {
  LanguageToggle,
  useLanguage,
} from "@/components/i18n/language-provider";
import { SentinelRadarLogo } from "@/components/ui/sentinel-radar-logo";
import type { VerificationSource } from "@/lib/advisory-sync";
import {
  DESTINATION_TRANSLATIONS_ID,
  localizeEmbassyId,
} from "@/lib/i18n-destinations";
import { getRequiredDocumentsForCountry } from "@/lib/destination-catalog";
import type { DestinationProfileDTO } from "@/lib/destination-service";
import {
  findGlobalCountry,
  rankCountrySuggestions,
  type SearchableCountryItem,
} from "@/lib/global-countries";

type RiskCategory = "LOW" | "ELEVATED" | "CRITICAL";

interface SafetyAlert {
  id: string;
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  date: string;
  detail: string;
}

interface Destination {
  id: string;
  iso: string;
  nameEn: string;
  nameId: string;
  aliases: string[];
  region: string;
  capital: string;
  riskLevel: 1 | 2 | 3 | 4;
  riskCategory: RiskCategory;
  lng: number;
  lat: number;
  imageUrl: string;
  lastUpdated: string;
  feedStatus?: "live" | "cached" | "seed";
  sources?: VerificationSource[];
  summary: string;
  alerts: SafetyAlert[];
  embassy: {
    missionName: string;
    address: string;
    hotline: string;
    localEmergency: string;
    email: string;
  };
}

const INITIAL_WHITELIST_DB: Destination[] = [
  // ================= LOW RISK (L1) =================
  {
    id: "jpn",
    iso: "JP",
    nameEn: "Japan",
    nameId: "Jepang",
    aliases: ["japan", "jepang", "nihon"],
    region: "East Asia",
    capital: "Tokyo",
    riskLevel: 1,
    riskCategory: "LOW",
    lng: 139.6917,
    lat: 35.6895,
    imageUrl: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    summary: "Exercise normal safety precautions. Japan maintains very low violent crime rates and high public transport reliability for WNI travelers.",
    alerts: [
      {
        id: "jpn-1",
        severity: "INFO",
        title: "Seismic & Tsunami Preparedness Protocol",
        date: "2026-10-15",
        detail: "Monitor Japan Meteorological Agency (JMA) advisories and local ward evacuation signs.",
      },
    ],
    embassy: {
      missionName: "KBRI Tokyo (Embassy of Indonesia in Japan)",
      address: "5-2-9 Higashi-Gotanda, Shinagawa-ku, Tokyo 141-0022 [DEMO]",
      hotline: "+81-3-0000-0101 [DEMO - DO NOT DIAL]",
      localEmergency: "Police: 110 | Ambulance: 119 [DEMO]",
      email: "consular.tokyo@demo-sentinel.id",
    },
  },
  {
    id: "che",
    iso: "CH",
    nameEn: "Switzerland",
    nameId: "Swiss",
    aliases: ["switzerland", "swiss"],
    region: "Western Europe",
    capital: "Bern",
    riskLevel: 1,
    riskCategory: "LOW",
    lng: 7.4474,
    lat: 46.948,
    imageUrl: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-19",
    summary: "Exercise normal precautions. Public security and infrastructure across Swiss cantons remain highly stable.",
    alerts: [
      {
        id: "che-1",
        severity: "INFO",
        title: "Alpine Weather & Rail Transit Notice",
        date: "2026-10-14",
        detail: "Observe high-altitude trail warnings and keep valuables secure at Geneva and Zurich rail hubs.",
      },
    ],
    embassy: {
      missionName: "KBRI Bern (Embassy of Indonesia in Switzerland)",
      address: "Elfenauweg 51, 3006 Bern, Switzerland [DEMO]",
      hotline: "+41-31-000-0102 [DEMO - DO NOT DIAL]",
      localEmergency: "Emergency: 112 | Police: 117 [DEMO]",
      email: "consular.bern@demo-sentinel.id",
    },
  },
  {
    id: "sgp",
    iso: "SG",
    nameEn: "Singapore",
    nameId: "Singapura",
    aliases: ["singapore", "singapura"],
    region: "Southeast Asia",
    capital: "Singapore",
    riskLevel: 1,
    riskCategory: "LOW",
    lng: 103.8198,
    lat: 1.3521,
    imageUrl: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-21",
    summary: "Exercise normal precautions. Singapore enforces strict public order regulations and maintains very low crime rates.",
    alerts: [
      {
        id: "sgp-1",
        severity: "INFO",
        title: "Strict Customs & E-Vaporizer Prohibition",
        date: "2026-10-18",
        detail: "Importing e-cigarettes/vapes or controlled medications without prior permit carries strict penalties.",
      },
    ],
    embassy: {
      missionName: "KBRI Singapura (Embassy of Indonesia in Singapore)",
      address: "7 Chatsworth Road, Singapore 249761 [DEMO]",
      hotline: "+65-6000-0103 [DEMO - DO NOT DIAL]",
      localEmergency: "Police: 999 | Ambulance: 995 [DEMO]",
      email: "consular.singapore@demo-sentinel.id",
    },
  },
  {
    id: "aus",
    iso: "AU",
    nameEn: "Australia",
    nameId: "Australia",
    aliases: ["australia", "aus"],
    region: "Oceania",
    capital: "Canberra",
    riskLevel: 1,
    riskCategory: "LOW",
    lng: 149.13,
    lat: -35.2809,
    imageUrl: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-18",
    summary: "Exercise normal precautions. Urban centers are safe; observe biosecurity rules and seasonal bushfire advisories.",
    alerts: [
      {
        id: "aus-1",
        severity: "INFO",
        title: "Biosecurity & Coastal Rip Current Advisory",
        date: "2026-10-11",
        detail: "Declare all food/plant items at border control and swim only between patrolled beach flags.",
      },
    ],
    embassy: {
      missionName: "KBRI Canberra (Embassy of Indonesia in Australia)",
      address: "8 Darwin Avenue, Yarralumla ACT 2600, Canberra [DEMO]",
      hotline: "+61-2-0000-0104 [DEMO - DO NOT DIAL]",
      localEmergency: "National Emergency: 000 [DEMO]",
      email: "consular.canberra@demo-sentinel.id",
    },
  },
  {
    id: "nzl",
    iso: "NZ",
    nameEn: "New Zealand",
    nameId: "Selandia Baru",
    aliases: ["new zealand", "selandia baru", "nz"],
    region: "Oceania",
    capital: "Wellington",
    riskLevel: 1,
    riskCategory: "LOW",
    lng: 174.7762,
    lat: -41.2865,
    imageUrl: "https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-17",
    summary: "Exercise normal safety precautions. New Zealand has a stable security environment and strong emergency infrastructure.",
    alerts: [
      {
        id: "nzl-1",
        severity: "INFO",
        title: "Alpine Tramping & Geothermal Safety",
        date: "2026-10-09",
        detail: "Register backcountry routes with DOC and stay on marked boardwalks in geothermal zones.",
      },
    ],
    embassy: {
      missionName: "KBRI Wellington (Embassy of Indonesia in New Zealand)",
      address: "70 Glen Road, Kelburn, Wellington 6012 [DEMO]",
      hotline: "+64-4-000-0105 [DEMO - DO NOT DIAL]",
      localEmergency: "Police / Fire / Ambulance: 111 [DEMO]",
      email: "consular.wellington@demo-sentinel.id",
    },
  },

  // ================= ELEVATED RISK (L2-L3) =================
  {
    id: "fra",
    iso: "FR",
    nameEn: "France",
    nameId: "Prancis",
    aliases: ["france", "prancis", "perancis"],
    region: "Western Europe",
    capital: "Paris",
    riskLevel: 2,
    riskCategory: "ELEVATED",
    lng: 2.3522,
    lat: 48.8566,
    imageUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    summary: "Exercise increased caution in France due to elevated Vigipirate security posture, urban demonstrations, and transit pickpocketing.",
    alerts: [
      {
        id: "fra-1",
        severity: "WARNING",
        title: "Vigipirate Heightened Security Posture",
        date: "2026-10-18",
        detail: "Expect armed patrols and bag checks at major transport terminals, museums, and public squares.",
      },
    ],
    embassy: {
      missionName: "KBRI Paris (Embassy of Indonesia in France)",
      address: "47-49 Rue Cortambert, 75116 Paris, France [DEMO]",
      hotline: "+33-1-0000-0201 [DEMO - DO NOT DIAL]",
      localEmergency: "Emergency: 112 | Police: 17 [DEMO]",
      email: "consular.paris@demo-sentinel.id",
    },
  },
  {
    id: "tha",
    iso: "TH",
    nameEn: "Thailand",
    nameId: "Thailand",
    aliases: ["thailand", "siam"],
    region: "Southeast Asia",
    capital: "Bangkok",
    riskLevel: 2,
    riskCategory: "ELEVATED",
    lng: 100.5018,
    lat: 13.7563,
    imageUrl: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-19",
    summary: "Exercise increased caution due to periodic rallies in Bangkok and martial law restrictions in far southern border provinces.",
    alerts: [
      {
        id: "tha-1",
        severity: "WARNING",
        title: "Southern Border Provinces Security Advisory",
        date: "2026-10-16",
        detail: "Avoid non-essential travel to Yala, Pattani, Narathiwat, and southern Songkhla provinces.",
      },
    ],
    embassy: {
      missionName: "KBRI Bangkok (Embassy of Indonesia in Thailand)",
      address: "600-602 Petchburi Road, Ratchathewi, Bangkok 10400 [DEMO]",
      hotline: "+66-2-000-0202 [DEMO - DO NOT DIAL]",
      localEmergency: "Tourist Police: 1155 | Police: 191 [DEMO]",
      email: "consular.bangkok@demo-sentinel.id",
    },
  },
  {
    id: "tur",
    iso: "TR",
    nameEn: "Turkey",
    nameId: "Turki",
    aliases: ["turkey", "turki", "turkiye"],
    region: "Eurasia / Middle East",
    capital: "Ankara",
    riskLevel: 3,
    riskCategory: "ELEVATED",
    lng: 32.8597,
    lat: 39.9334,
    imageUrl: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    summary: "Reconsider travel to southeastern border zones and exercise increased caution nationwide due to security operations.",
    alerts: [
      {
        id: "tur-1",
        severity: "WARNING",
        title: "Restricted 10-km Syrian Border Zone",
        date: "2026-10-17",
        detail: "Avoid travel near Hatay, Kilis, Gaziantep, Sanliurfa, and Mardin border zones.",
      },
    ],
    embassy: {
      missionName: "KBRI Ankara (Embassy of Indonesia in Türkiye)",
      address: "Prof. Dr. Aziz Sancar Sokak No. 10, Çankaya, Ankara [DEMO]",
      hotline: "+90-312-000-0301 [DEMO - DO NOT DIAL]",
      localEmergency: "National Emergency: 112 [DEMO]",
      email: "consular.ankara@demo-sentinel.id",
    },
  },
  {
    id: "bra",
    iso: "BR",
    nameEn: "Brazil",
    nameId: "Brasil",
    aliases: ["brazil", "brasil"],
    region: "South America",
    capital: "Brasília",
    riskLevel: 2,
    riskCategory: "ELEVATED",
    lng: -47.9292,
    lat: -15.7801,
    imageUrl: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-18",
    summary: "Exercise increased caution in Brazil due to high rates of urban armed robbery and gang activity in informal settlements.",
    alerts: [
      {
        id: "bra-1",
        severity: "WARNING",
        title: "Urban Armed Robbery & Favela Exclusion",
        date: "2026-10-15",
        detail: "Do not enter informal housing developments (favelas) and use only registered transit at night.",
      },
    ],
    embassy: {
      missionName: "KBRI Brasília (Embassy of Indonesia in Brazil)",
      address: "SES Avenida das Nações Quadra 805 Lote 20, Brasília-DF [DEMO]",
      hotline: "+55-61-0000-0204 [DEMO - DO NOT DIAL]",
      localEmergency: "Police: 190 | SAMU: 192 [DEMO]",
      email: "consular.brasilia@demo-sentinel.id",
    },
  },
  {
    id: "egy",
    iso: "EG",
    nameEn: "Egypt",
    nameId: "Mesir",
    aliases: ["egypt", "mesir"],
    region: "North Africa / Middle East",
    capital: "Cairo",
    riskLevel: 3,
    riskCategory: "ELEVATED",
    lng: 31.2357,
    lat: 30.0444,
    imageUrl: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-21",
    summary: "Reconsider travel to North Sinai and Western Desert border corridors due to militant operations and military exclusion zones.",
    alerts: [
      {
        id: "egy-1",
        severity: "WARNING",
        title: "North Sinai & Western Desert Exclusion Zones",
        date: "2026-10-19",
        detail: "Civilian travel to North Sinai and Libyan border corridors is strictly prohibited.",
      },
    ],
    embassy: {
      missionName: "KBRI Kairo (Embassy of Indonesia in Egypt)",
      address: "13 Aisha El-Taimouria St., Garden City, Cairo [DEMO]",
      hotline: "+20-2-0000-0302 [DEMO - DO NOT DIAL]",
      localEmergency: "Police: 122 | Ambulance: 123 [DEMO]",
      email: "consular.cairo@demo-sentinel.id",
    },
  },

  // ================= CRITICAL RISK (L4) =================
  {
    id: "mli",
    iso: "ML",
    nameEn: "Mali",
    nameId: "Mali",
    aliases: ["mali"],
    region: "West Africa (Sahel)",
    capital: "Bamako",
    riskLevel: 4,
    riskCategory: "CRITICAL",
    lng: -8.0029,
    lat: 12.6392,
    imageUrl: "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-21",
    summary: "DO NOT TRAVEL. Critical threat of armed conflict, kidnapping, and IED attacks across Mali.",
    alerts: [
      {
        id: "mli-1",
        severity: "CRITICAL",
        title: "CRITICAL: Armed Conflict & Kidnapping Threat",
        date: "2026-10-20",
        detail: "Armed groups actively target transport corridors and foreign nationals. Remote consular support via KBRI Dakar.",
      },
    ],
    embassy: {
      missionName: "KBRI Dakar (Accredited to Republic of Mali)",
      address: "Avenue Cheikh Anta Diop, Dakar, Senegal [DEMO]",
      hotline: "+221-33-000-0401 [DEMO SOS - DO NOT DIAL]",
      localEmergency: "Mali Police: 17 | Ambulance: 15 [DEMO]",
      email: "sos.dakar-mali@demo-sentinel.id",
    },
  },
  {
    id: "hti",
    iso: "HT",
    nameEn: "Haiti",
    nameId: "Haiti",
    aliases: ["haiti"],
    region: "Caribbean",
    capital: "Port-au-Prince",
    riskLevel: 4,
    riskCategory: "CRITICAL",
    lng: -72.3074,
    lat: 18.5944,
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-21",
    summary: "DO NOT TRAVEL. Widespread armed gang violence, kidnapping for ransom, and severe infrastructure disruption.",
    alerts: [
      {
        id: "hti-1",
        severity: "CRITICAL",
        title: "CRITICAL: State of Emergency & Gang Blockades",
        date: "2026-10-20",
        detail: "WNI in Haiti should shelter in place and contact KBRI Havana immediately for evacuation coordination.",
      },
    ],
    embassy: {
      missionName: "KBRI Havana (Accredited to Republic of Haiti)",
      address: "5ta Avenida No. 1607, Miramar, Havana, Cuba [DEMO]",
      hotline: "+53-7-000-0402 [DEMO SOS - DO NOT DIAL]",
      localEmergency: "Haiti Police: 114 [DEMO]",
      email: "sos.havana-haiti@demo-sentinel.id",
    },
  },
  {
    id: "syr",
    iso: "SY",
    nameEn: "Syria",
    nameId: "Suriah",
    aliases: ["syria", "suriah"],
    region: "Middle East / Levant",
    capital: "Damascus",
    riskLevel: 4,
    riskCategory: "CRITICAL",
    lng: 36.2765,
    lat: 33.5138,
    imageUrl: "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-21",
    summary: "DO NOT TRAVEL. Ongoing armed hostilities, airstrikes, unexploded ordnance, and severe infrastructure damage.",
    alerts: [
      {
        id: "syr-1",
        severity: "CRITICAL",
        title: "CRITICAL: Active Armed Conflict & Mandatory Registration",
        date: "2026-10-21",
        detail: "All WNI remaining in Syria must maintain daily contact with the KBRI Damascus Protection Task Force.",
      },
    ],
    embassy: {
      missionName: "KBRI Damaskus (Embassy of Indonesia in Syria)",
      address: "Mezzeh Eastern Villas, Damascus [DEMO]",
      hotline: "+963-11-000-0403 [DEMO SOS - DO NOT DIAL]",
      localEmergency: "Ambulance: 110 | Police: 112 [DEMO]",
      email: "sos.damascus@demo-sentinel.id",
    },
  },
  {
    id: "yem",
    iso: "YE",
    nameEn: "Yemen",
    nameId: "Yaman",
    aliases: ["yemen", "yaman"],
    region: "Middle East / Arabian Peninsula",
    capital: "Sanaa",
    riskLevel: 4,
    riskCategory: "CRITICAL",
    lng: 44.2075,
    lat: 15.3694,
    imageUrl: "https://images.unsplash.com/photo-1578895101408-1a36b834405b?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-21",
    summary: "DO NOT TRAVEL. Active military conflict, Red Sea maritime/aerial strikes, landmines, and acute humanitarian crisis.",
    alerts: [
      {
        id: "yem-1",
        severity: "CRITICAL",
        title: "CRITICAL: Aerial Strike Hazard & Evacuation Corridor",
        date: "2026-10-20",
        detail: "Coordinate overland evacuation clearance via KBRI Muscat (Oman).",
      },
    ],
    embassy: {
      missionName: "KBRI Muscat (Accredited Evacuation Mission for Yemen)",
      address: "Way 3022, Building 1845, Shatti Al-Qurum, Muscat, Oman [DEMO]",
      hotline: "+968-24-000-0404 [DEMO SOS - DO NOT DIAL]",
      localEmergency: "Local Emergency: 199 [DEMO]",
      email: "sos.muscat-yemen@demo-sentinel.id",
    },
  },
  {
    id: "som",
    iso: "SO",
    nameEn: "Somalia",
    nameId: "Somalia",
    aliases: ["somalia"],
    region: "East Africa (Horn of Africa)",
    capital: "Mogadishu",
    riskLevel: 4,
    riskCategory: "CRITICAL",
    lng: 45.3182,
    lat: 2.0469,
    imageUrl: "https://images.unsplash.com/photo-1489392191049-fc10c97e64b6?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-21",
    summary: "DO NOT TRAVEL. Extreme threat of terrorist bombings, kidnapping, and maritime piracy off the Horn of Africa.",
    alerts: [
      {
        id: "som-1",
        severity: "CRITICAL",
        title: "CRITICAL: Complex Terrorist Threat",
        date: "2026-10-21",
        detail: "Frequent mortar and VBIED attacks in Mogadishu. Remote protection coordinated via KBRI Nairobi.",
      },
    ],
    embassy: {
      missionName: "KBRI Nairobi (Accredited to Somalia)",
      address: "Menengai Road, Upper Hill, Nairobi, Kenya [DEMO]",
      hotline: "+254-20-000-0405 [DEMO SOS - DO NOT DIAL]",
      localEmergency: "Mogadishu Emergency: 888 / 999 [DEMO]",
      email: "sos.nairobi-somalia@demo-sentinel.id",
    },
  },
];

export interface SentinelPlatformProps {
  initialDestinationQuery?: string;
  initialSessionUser?: SessionUser | null;
}

export default function SentinelPlatform({
  initialDestinationQuery,
  initialSessionUser = null,
}: SentinelPlatformProps) {
  const { lang, t } = useLanguage();
  const isId = lang === "id";
  const [countries, setCountries] = useState<Destination[]>(INITIAL_WHITELIST_DB);
  const [selectedId, setSelectedId] = useState<string>("aus");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchDropdownOpen, setSearchDropdownOpen] = useState<boolean>(false);
  const [invalidQuery, setInvalidQuery] = useState<string | null>(null);
  const [searching, setSearching] = useState<boolean>(false);
  const [searchSource, setSearchSource] = useState<string | null>(null);
  const searchRequestId = useRef<number>(0);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(initialSessionUser);
  const [loginOpen, setLoginOpen] = useState<boolean>(false);
  const [loginMode, setLoginMode] = useState<"signin" | "register">("signin");
  const [loginNotice, setLoginNotice] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>(["jpn", "aus", "syr"]);
  const [watchlistNotes, setWatchlistNotes] = useState<Record<string, string>>({});
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>("");
  const [watchlistOpen, setWatchlistOpen] = useState<boolean>(false);
  const [riskFilter, setRiskFilter] = useState<"ALL" | RiskCategory>("ALL");
  const [riskGuideOpen, setRiskGuideOpen] = useState<boolean>(false);
  const [mapRiskGuideOpen, setMapRiskGuideOpen] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncingFeeds, setSyncingFeeds] = useState<boolean>(false);
  const [newSourceName, setNewSourceName] = useState<string>("");
  const [newSourceUrl, setNewSourceUrl] = useState<string>("");
  const [sourceError, setSourceError] = useState<string | null>(null);
  const role: "traveler" | "admin" = sessionUser?.role === "ADMINISTRATOR" ? "admin" : "traveler";
  const canUseWatchlist = sessionUser?.role === "TRAVELER";
  const mapRef = useRef<MapRef | null>(null);
  const [mapProjection, setMapProjection] = useState<MapProjectionType>("globe");
  const [viewport, setViewport] = useState<{
    center: [number, number];
    zoom: number;
    bearing: number;
    pitch: number;
  }>({
    center: [118, -2],
    zoom: 1.85,
    bearing: 0,
    pitch: 0,
  });

  const activeCountry = countries.find((c) => c.id === selectedId) ?? countries[0];
  const localizedEmbassy = isId
    ? localizeEmbassyId(activeCountry.embassy, activeCountry.nameId)
    : activeCountry.embassy;

  // Open Log In modal immediately when returning from password reset (?auth=signin)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("auth") === "signin") {
      window.sessionStorage.setItem("sentinel_welcome_seen", "1");
      queueMicrotask(() => {
        setLoginMode("signin");
        setLoginOpen(true);
      });
    }
  }, []);

  // Apply initial destination chosen during onboarding
  useEffect(() => {
    if (!initialDestinationQuery) return;
    void runDestinationSearch(initialDestinationQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialDestinationQuery]);

  // Restore HttpOnly session, live advisory feeds, and persisted admin overrides on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [meRes, overridesRes, advisoriesRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/admin/destinations"),
          fetch("/api/advisories"),
        ]);
        if (!active) return;
        if (meRes.ok) {
          const meData = await meRes.json();
          if (meData.authenticated && meData.user) {
            setSessionUser(meData.user as SessionUser);
          } else if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            if (params.get("auth") === "signin") {
              window.sessionStorage.setItem("sentinel_welcome_seen", "1");
              setLoginMode("signin");
              setLoginOpen(true);
            }
          }
        }
        const liveAdvisories = advisoriesRes.ok
          ? ((await advisoriesRes.json()) as {
              lastSyncedAt?: string | null;
              advisories?: Record<
                string,
                {
                  riskLevel: 1 | 2 | 3 | 4;
                  riskCategory: RiskCategory;
                  lastUpdated: string;
                  feedStatus: "live" | "cached" | "seed";
                  sources: VerificationSource[];
                }
              >;
            })
          : null;
        if (liveAdvisories?.lastSyncedAt) {
          setLastSyncedAt(liveAdvisories.lastSyncedAt);
        }
        const overrides = overridesRes.ok
          ? ((await overridesRes.json()).overrides as Record<
              string,
              { riskLevel: 1 | 2 | 3 | 4; riskCategory: RiskCategory }
            >)
          : {};

        setCountries((prev) =>
          prev.map((c) => {
            const live = liveAdvisories?.advisories?.[c.id];
            const ov = overrides?.[c.id];
            return {
              ...c,
              riskLevel: ov?.riskLevel ?? live?.riskLevel ?? c.riskLevel,
              riskCategory:
                ov?.riskCategory ?? live?.riskCategory ?? c.riskCategory,
              lastUpdated: live?.lastUpdated ?? c.lastUpdated,
              feedStatus: live?.feedStatus ?? c.feedStatus,
              sources: live?.sources ?? c.sources,
            };
          }),
        );
      } catch {
        // Ignore network errors on initial hydration
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Sync Traveler watchlist from backend when signed in
  useEffect(() => {
    if (sessionUser?.role !== "TRAVELER") return;
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/watchlist");
        if (!res.ok || !active) return;
        const data = await res.json();
        if (Array.isArray(data.items)) {
          setWatchlist(
            data.items.map((item: { slug: string }) => item.slug),
          );
          const notesMap: Record<string, string> = {};
          for (const item of data.items as Array<{
            slug: string;
            reminderNote?: string | null;
          }>) {
            if (item.reminderNote) notesMap[item.slug] = item.reminderNote;
          }
          setWatchlistNotes(notesMap);
        }
      } catch {
        // Keep local state if offline
      }
    })();
    return () => {
      active = false;
    };
  }, [sessionUser]);

  const handleSelectCountry = (country: Destination) => {
    setInvalidQuery(null);
    setSelectedId(country.id);
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: [country.lng, country.lat],
        zoom: 4,
        duration: 1100,
        essential: true,
      });
    } else {
      setViewport((prev) => ({
        ...prev,
        center: [country.lng, country.lat],
        zoom: 4,
      }));
    }
  };

  /** UC-01 / UC-10: <<boundary>> → GET /api/destinations?q=… (<<controller>>). */
  const runDestinationSearch = async (rawQueryInput: string) => {
    const raw = rawQueryInput.trim();
    setSearchQuery(rawQueryInput);

    // 1. Validate input length locally (Alternative Flow 3a)
    if (!raw || raw.length > 80) {
      setSearchSource(null);
      setInvalidQuery(rawQueryInput || "[EMPTY INPUT]");
      return;
    }

    // 2. Set searching state
    const requestId = ++searchRequestId.current;
    setSearching(true);

    try {
      // 3. Fetch from Controller API route
      const res = await fetch(`/api/destinations?q=${encodeURIComponent(raw)}`);

      // 4. If !res.ok (404 / 400), trigger the Alternative Flow UI
      if (!res.ok) {
        if (requestId === searchRequestId.current) {
          setSearchSource(null);
          setInvalidQuery(rawQueryInput);
        }
        return;
      }

      const data = await res.json();
      if (requestId !== searchRequestId.current) return;

      const profile = data.profile as DestinationProfileDTO | null;
      if (!profile) {
        setSearchSource(null);
        setInvalidQuery(rawQueryInput);
        return;
      }

      // 5. If 200 OK, merge profile and update selected country via handleSelectCountry(matched)
      const slug =
        profile.slug ?? profile.destination.isoAlpha3Code.toLowerCase();
      const baseCountry =
        countries.find(
          (c) =>
            c.id === slug ||
            c.nameEn.toLowerCase() === profile.countryName.toLowerCase() ||
            c.iso.toLowerCase() === profile.iso2.toLowerCase()
        ) ?? countries[0];

      const matched: Destination = {
        ...baseCountry,
        id: slug,
        iso: profile.iso2 ?? baseCountry.iso,
        nameEn: profile.countryName ?? baseCountry.nameEn,
        nameId: profile.nameId ?? baseCountry.nameId,
        region: profile.region ?? baseCountry.region,
        capital: profile.capital ?? baseCountry.capital,
        riskLevel: profile.riskLevel,
        riskCategory: profile.riskCategory,
        lng: profile.lng ?? baseCountry.lng,
        lat: profile.lat ?? baseCountry.lat,
        imageUrl: profile.imageUrl ?? baseCountry.imageUrl,
        lastUpdated: profile.lastUpdated ?? baseCountry.lastUpdated,
        feedStatus: profile.feedStatus ?? baseCountry.feedStatus,
        sources: profile.sources ?? baseCountry.sources,
        summary: profile.summary ?? profile.generalInfo ?? baseCountry.summary,
        alerts: profile.activeAlerts.map((a) => ({
          id: a.id ?? `${slug}-${a.alertId}`,
          severity: a.severity,
          title: a.title,
          date: a.date,
          detail: a.detail,
        })),
        embassy: profile.embassy ?? baseCountry.embassy,
      };

      setCountries((prev) => {
        const exists = prev.some((c) => c.id === matched.id);
        return exists
          ? prev.map((c) => (c.id === matched.id ? matched : c))
          : [...prev, matched];
      });
      setSearchSource((data.dataSource as string) ?? "demo-seed");
      handleSelectCountry(matched);
    } catch {
      if (requestId !== searchRequestId.current) return;
      // 6. Graceful local fallback when API is offline
      const norm = raw.replace(/\s+/g, " ").toLowerCase();
      const matched = countries.find(
        (c) =>
          c.nameEn.toLowerCase() === norm ||
          c.nameId.toLowerCase() === norm ||
          c.iso.toLowerCase() === norm ||
          c.aliases.includes(norm)
      );
      if (matched) {
        setSearchSource("local-fallback");
        handleSelectCountry(matched);
      } else {
        const globalFallback = findGlobalCountry(raw);
        if (globalFallback) {
          const synthetic: Destination = {
            ...countries[0],
            id: globalFallback.slug,
            iso: globalFallback.iso2,
            nameEn: globalFallback.nameEn,
            nameId: globalFallback.nameId,
            aliases: globalFallback.aliases,
            region: globalFallback.region,
            capital: globalFallback.capital,
            riskLevel: 1,
            riskCategory: "LOW",
            lng: globalFallback.lng,
            lat: globalFallback.lat,
            imageUrl:
              "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=400&q=80",
            lastUpdated: new Date().toISOString().slice(0, 10),
            feedStatus: "seed",
            sources: [],
            summary: `Global travel safety profile for ${globalFallback.nameEn} (${globalFallback.nameId}). Verify entry requirements and register via Kemlu Peduli WNI before departure.`,
            alerts: [
              {
                id: `${globalFallback.slug}-offline-1`,
                severity: "INFO",
                title: `General Travel Advisory — ${globalFallback.nameEn}`,
                date: new Date().toISOString().slice(0, 10),
                detail: `Monitor local conditions and Kemlu Safe Travel updates for ${globalFallback.nameEn}.`,
              },
            ],
            embassy: {
              missionName: `KBRI / Indonesian Mission (${globalFallback.region} — via Kemlu RI)`,
              address: `Consult Kemlu Safe Travel / Peduli WNI for accredited KBRI serving ${globalFallback.nameEn}`,
              hotline: "+62 812-9007-0027 (Kemlu WNI 24/7)",
              localEmergency: "112 / 911",
              email: "perlindungan.wni@kemlu.go.id",
            },
          };
          setCountries((prev) =>
            prev.some((c) => c.id === synthetic.id)
              ? prev
              : [...prev, synthetic]
          );
          setSearchSource("local-fallback");
          handleSelectCountry(synthetic);
        } else {
          setSearchSource(null);
          setInvalidQuery(rawQueryInput);
        }
      }
    } finally {
      if (requestId === searchRequestId.current) {
        setSearching(false);
      }
    }
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await runDestinationSearch(searchQuery);
  };

  const handleLoginSuccess = (user: SessionUser) => {
    setSessionUser(user);
    setLoginOpen(false);
    setLoginNotice(`Signed in as ${user.fullName}.`);
    window.setTimeout(() => setLoginNotice(null), 5000);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors
    }
    setSessionUser(null);
    setLoginNotice(null);
  };

  const toggleWatchlist = async (id: string) => {
    if (!sessionUser) {
      setLoginOpen(true);
      return;
    }
    if (!canUseWatchlist) return;
    const isSaved = watchlist.includes(id);
    setWatchlist((prev) =>
      isSaved ? prev.filter((item) => item !== id) : [id, ...prev]
    );
    try {
      if (isSaved) {
        await fetch(`/api/watchlist?slug=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
      } else {
        await fetch("/api/watchlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ countrySlug: id }),
        });
      }
    } catch {
      // Keep optimistic state if offline
    }
  };

  const saveWatchlistNote = async (slug: string) => {
    const trimmed = noteDraft.trim().slice(0, 255);
    setWatchlistNotes((prev) => {
      const next = { ...prev };
      if (trimmed) next[slug] = trimmed;
      else delete next[slug];
      return next;
    });
    setEditingNoteId(null);
    try {
      await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ countrySlug: slug, reminderNote: trimmed }),
      });
    } catch {
      // Keep optimistic note if offline
    }
  };

  const formatUpdatedLabel = (isoOrDate: string) => {
    const parsed = new Date(isoOrDate);
    if (Number.isNaN(parsed.getTime())) return isoOrDate;
    return parsed.toLocaleString("en-GB", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleSyncLiveApis = async () => {
    setSyncingFeeds(true);
    try {
      const res = await fetch("/api/admin/sync-advisories", { method: "POST" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.lastSyncedAt) setLastSyncedAt(data.lastSyncedAt as string);
      const advisories = data.advisories as Record<
        string,
        {
          riskLevel: 1 | 2 | 3 | 4;
          riskCategory: RiskCategory;
          lastUpdated: string;
          feedStatus: "live" | "cached" | "seed";
          sources: VerificationSource[];
        }
      >;
      if (advisories) {
        setCountries((prev) =>
          prev.map((c) =>
            advisories[c.id]
              ? {
                  ...c,
                  riskLevel: advisories[c.id].riskLevel,
                  riskCategory: advisories[c.id].riskCategory,
                  lastUpdated: advisories[c.id].lastUpdated,
                  feedStatus: advisories[c.id].feedStatus,
                  sources: advisories[c.id].sources,
                }
              : c,
          ),
        );
      }
    } finally {
      setSyncingFeeds(false);
    }
  };

  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setSourceError(null);
    const name = newSourceName.trim();
    const url = newSourceUrl.trim();
    if (!name || !url) {
      setSourceError("Please enter both source name and https:// URL.");
      return;
    }
    try {
      const res = await fetch("/api/admin/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          countrySlug: activeCountry.id,
          name,
          url,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setSourceError(data.error ?? "Failed to add verification source.");
        return;
      }
      const created = data.source as VerificationSource;
      setCountries((prev) =>
        prev.map((c) =>
          c.id === activeCountry.id
            ? { ...c, sources: [created, ...(c.sources ?? [])] }
            : c,
        ),
      );
      setNewSourceName("");
      setNewSourceUrl("");
    } catch {
      setSourceError("Network error while adding source.");
    }
  };

  const handleDeleteSource = async (sourceId: string) => {
    setCountries((prev) =>
      prev.map((c) =>
        c.id === activeCountry.id
          ? {
              ...c,
              sources: (c.sources ?? []).filter((s) => s.id !== sourceId),
            }
          : c,
      ),
    );
    try {
      await fetch(
        `/api/admin/sources?slug=${encodeURIComponent(activeCountry.id)}&id=${encodeURIComponent(sourceId)}`,
        { method: "DELETE" },
      );
    } catch {
      // Keep optimistic removal
    }
  };

  const resetWorldView = () => {
    if (mapRef.current) {
      mapRef.current.flyTo({
        center: [118, -2],
        zoom: 1.85,
        bearing: 0,
        pitch: 0,
        duration: 900,
        essential: true,
      });
    } else {
      setViewport({
        center: [118, -2],
        zoom: 1.85,
        bearing: 0,
        pitch: 0,
      });
    }
  };

  const getRiskStyle = (level: 1 | 2 | 3 | 4) => {
    if (level === 1) {
      return {
        glyph: "●",
        badge: t.risk.l1Badge,
        code: "L1",
        sub: t.risk.l1Sub,
        bannerBg:
          "bg-gradient-to-br from-emerald-50/60 via-white/45 to-teal-50/50 backdrop-blur-2xl ring-1 ring-emerald-500/25 border border-white/75 border-l-4 border-l-emerald-600 shadow-[0_14px_38px_-10px_rgba(0,150,138,0.16)] text-slate-900",
        iconWrap: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-600/25",
        badgeBg:
          "bg-emerald-100/90 text-emerald-900 ring-1 ring-emerald-600/20",
        subText: "text-emerald-800",
        pinBg: "bg-emerald-500 border-white",
        chipIdle:
          "bg-white/50 backdrop-blur-md text-slate-800 ring-1 ring-white/75 hover:bg-emerald-50/75 hover:text-emerald-950 hover:ring-emerald-300",
        chipActive:
          "bg-gradient-to-r from-emerald-600 to-teal-600 text-white ring-2 ring-emerald-600/30 shadow-sm",
        chipCode: "text-emerald-700",
        Icon: ShieldCheck,
      };
    }
    if (level === 2 || level === 3) {
      return {
        glyph: "▲",
        badge: level === 2 ? t.risk.l2Badge : t.risk.l3Badge,
        code: `L${level}`,
        sub: level === 2 ? t.risk.l2Sub : t.risk.l3Sub,
        bannerBg:
          "bg-gradient-to-br from-amber-50/60 via-white/45 to-orange-50/45 backdrop-blur-2xl ring-1 ring-amber-500/30 border border-white/75 border-l-4 border-l-amber-500 shadow-[0_14px_38px_-10px_rgba(245,158,11,0.18)] text-slate-900",
        iconWrap: "bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-500/25",
        badgeBg: "bg-amber-100/90 text-amber-900 ring-1 ring-amber-600/25",
        subText: "text-amber-800",
        pinBg: "bg-amber-500 border-white",
        chipIdle:
          "bg-white/50 backdrop-blur-md text-slate-800 ring-1 ring-white/75 hover:bg-amber-50/80 hover:text-amber-950 hover:ring-amber-300",
        chipActive:
          "bg-gradient-to-r from-amber-500 to-orange-500 text-white ring-2 ring-amber-500/30 shadow-sm",
        chipCode: "text-amber-700",
        Icon: AlertTriangle,
      };
    }
    return {
      glyph: "◆",
      badge: t.risk.l4Badge,
      code: "L4",
      sub: t.risk.l4Sub,
      bannerBg:
        "bg-gradient-to-br from-rose-50/60 via-white/45 to-red-50/45 backdrop-blur-2xl ring-1 ring-rose-500/30 border border-white/75 border-l-4 border-l-rose-600 shadow-[0_14px_38px_-10px_rgba(225,29,72,0.18)] text-slate-900",
      iconWrap: "bg-gradient-to-br from-rose-600 to-red-700 text-white shadow-sm shadow-rose-600/25",
      badgeBg: "bg-rose-100/90 text-rose-900 ring-1 ring-rose-600/25",
      subText: "text-rose-800",
      pinBg: "bg-rose-600 border-white",
      chipIdle:
        "bg-white/50 backdrop-blur-md text-slate-800 ring-1 ring-white/75 hover:bg-rose-50/80 hover:text-rose-950 hover:ring-rose-300",
      chipActive:
        "bg-gradient-to-r from-rose-600 to-red-600 text-white ring-2 ring-rose-600/30 shadow-sm",
      chipCode: "text-rose-700",
      Icon: ShieldAlert,
    };
  };

  const activeTheme = getRiskStyle(activeCountry.riskLevel);
  const ActiveIcon = activeTheme.Icon;
  const filteredCountries =
    riskFilter === "ALL"
      ? countries
      : countries.filter((c) => c.riskCategory === riskFilter);

  return (
    <div className="min-h-screen sentinel-mesh-bg text-slate-900 font-sans antialiased pb-24 md:pb-10">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/55 backdrop-blur-2xl border-b border-white/70 shadow-[0_4px_24px_rgba(2,27,67,0.05)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <SentinelRadarLogo className="size-10" />
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-[0.22em] text-[#021B43]">
                SENTINEL
              </h1>
              <p className="text-xs font-medium text-[#021B43]/70">
                {t.brandSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageToggle />
            <button
              id="watchlist-toggle-btn"
              type="button"
              onClick={() => setWatchlistOpen((v) => !v)}
              aria-expanded={watchlistOpen}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ring-1 ${
                watchlistOpen
                  ? "bg-[#021B43] text-white ring-[#021B43]"
                  : "bg-white/80 hover:bg-white text-[#021B43] ring-slate-200/80"
              }`}
            >
              <Bookmark className={`size-3.5 ${watchlistOpen ? "text-teal-300" : "text-[#00968A]"}`} />
              <span>{t.platform.watchlistTitle}</span>
              <span
                className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full ${
                  watchlistOpen
                    ? "bg-white/15 text-white"
                    : "bg-teal-50 text-teal-800"
                }`}
              >
                {canUseWatchlist ? watchlist.length : 0}
              </span>
            </button>
            {sessionUser ? (
              <>
                <div
                  id="session-badge"
                  className="inline-flex items-center gap-2 bg-slate-900 text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-2xs"
                >
                  <UserCheck className="size-4 text-teal-400" />
                  <span>{sessionUser.fullName}</span>
                  <span className="font-mono bg-white/15 text-teal-200 px-2 py-0.5 rounded-md text-[10px] tracking-wider">
                    {sessionUser.role === "ADMINISTRATOR"
                      ? "ADMIN"
                      : isId
                        ? "PELANCONG • WNI"
                        : "TRAVELER • WNI"}
                  </span>
                </div>
                <button
                  id="logout-btn"
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-100 text-slate-700 ring-1 ring-slate-200 text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors"
                >
                  <LogOut className="size-3.5" /> {t.auth.signOut}
                </button>
              </>
            ) : (
              <button
                id="open-login-btn"
                type="button"
                onClick={() => setLoginOpen(true)}
                className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 active:scale-[0.99] text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-all"
              >
                <LogIn className="size-4" /> {t.auth.logIn}
              </button>
            )}
          </div>
        </div>
      </header>

      <LoginModal
        open={loginOpen}
        initialMode={loginMode}
        onClose={() => setLoginOpen(false)}
        onSuccess={handleLoginSuccess}
      />

      {loginNotice && (
        <div
          id="login-success-toast"
          role="status"
          className="fixed bottom-5 right-5 z-40 max-w-sm flex items-start gap-2.5 bg-slate-900 text-white text-xs font-medium px-4 py-3.5 rounded-xl shadow-xl ring-1 ring-white/10 border-l-4 border-teal-400 animate-in slide-in-from-bottom-4 fade-in duration-200"
        >
          <CheckCircle2 className="size-4 text-teal-400 shrink-0 mt-0.5" />
          <span>{loginNotice}</span>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-6">
        {/* Administrator Override Bar */}
        {role === "admin" && (
          <section className="sentinel-no-print rounded-2xl bg-slate-900 text-white p-5 shadow-sm ring-1 ring-slate-800 border-l-4 border-l-teal-400 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              <RefreshCw className="size-4 text-teal-400" />
              <span>
                Administrator Mode: Simulate Risk Level Change for{" "}
                <span className="text-teal-300 font-bold">
                  {activeCountry.nameEn}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              {([1, 2, 3, 4] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={async () => {
                    const nextCategory: RiskCategory =
                      lvl === 1
                        ? "LOW"
                        : lvl === 4
                          ? "CRITICAL"
                          : "ELEVATED";
                    setCountries((prev) =>
                      prev.map((c) =>
                        c.id === activeCountry.id
                          ? {
                              ...c,
                              riskLevel: lvl,
                              riskCategory: nextCategory,
                            }
                          : c
                      )
                    );
                    try {
                      await fetch("/api/admin/destinations", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          countrySlug: activeCountry.id,
                          riskLevel: lvl,
                        }),
                      });
                    } catch {
                      // Keep optimistic UI state if offline
                    }
                  }}
                  className={`font-mono text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
                    activeCountry.riskLevel === lvl
                      ? "bg-teal-500 text-slate-950 shadow-xs"
                      : "bg-slate-800 text-slate-300 ring-1 ring-slate-700 hover:bg-slate-700"
                  }`}
                >
                  Set L{lvl}
                </button>
              ))}
              <button
                id="admin-sync-live-btn"
                type="button"
                disabled={syncingFeeds}
                onClick={handleSyncLiveApis}
                className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-[#00968A] hover:bg-teal-600 disabled:opacity-60 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
              >
                <RefreshCw
                  className={`size-3.5 ${syncingFeeds ? "animate-spin" : ""}`}
                />
                {syncingFeeds ? "Syncing…" : "Sync Live API"}
              </button>
            </div>
          </section>
        )}

        {/* Search Section (Full width, zero layout shift) */}
        <section id="search-section" className="sentinel-no-print sentinel-glass rounded-3xl p-6">
            <form onSubmit={handleSearchSubmit} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="country-search"
                  className="block text-sm font-bold tracking-tight text-slate-900"
                >
                  {t.platform.searchSectionTitle}
                </label>
                <span className="text-xs text-slate-500">
                  {t.platform.searchIndexHint}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="size-4 text-slate-400 pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="country-search"
                    type="text"
                    autoComplete="off"
                    value={searchQuery}
                    onFocus={() => setSearchDropdownOpen(true)}
                    onBlur={() => {
                      window.setTimeout(() => setSearchDropdownOpen(false), 150);
                    }}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchDropdownOpen(true);
                    }}
                    placeholder={t.platform.searchPlaceholder}
                    className="w-full rounded-2xl border border-white/80 bg-white/55 backdrop-blur-md pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 transition focus:outline-none focus:bg-white/85 focus:border-[#00968A] focus:ring-4 focus:ring-teal-500/15"
                  />
                  {searchDropdownOpen && searchQuery.trim().length > 0 && (() => {
                    const curatedItems: SearchableCountryItem[] = countries.map((c) => ({
                      id: c.id,
                      iso: c.iso,
                      iso3: c.id.toUpperCase(),
                      nameEn: c.nameEn,
                      nameId: c.nameId,
                      capital: c.capital,
                      region: c.region,
                      lng: c.lng,
                      lat: c.lat,
                      riskLevel: c.riskLevel,
                      isCurated: INITIAL_WHITELIST_DB.some((w) => w.id === c.id),
                      aliases: c.aliases,
                    }));
                    const hits = rankCountrySuggestions(searchQuery, curatedItems, 8);
                    if (hits.length === 0) return null;
                    return (
                      <div
                        role="listbox"
                        aria-label="Country search suggestions"
                        className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-xl p-1.5 max-h-60 overflow-y-auto"
                      >
                        {hits.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              setSearchDropdownOpen(false);
                              void runDestinationSearch(item.nameEn);
                            }}
                            className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-teal-50/70 transition-colors"
                          >
                            <span className="font-semibold text-slate-800">
                              {isId ? item.nameId : item.nameEn}{" "}
                              <span className="font-normal text-slate-400">
                                ({isId ? item.nameEn : item.nameId})
                              </span>
                            </span>
                            {item.isCurated && item.riskLevel ? (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 ring-1 ring-teal-600/20">
                                {isId ? "Terverifikasi" : "Verified"} · L{item.riskLevel}
                              </span>
                            ) : (
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 ring-1 ring-slate-200/80">
                                {t.onboarding.globalFeed}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    );
                  })()}
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={searching}
                    className="rounded-2xl bg-gradient-to-r from-[#00968A] to-teal-700 hover:brightness-105 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm px-5 py-2.5 shadow-sm shadow-teal-700/20 transition-all inline-flex items-center justify-center gap-2"
                  >
                    <Search className="size-4" />
                    {searching ? t.platform.searchingButton : t.platform.searchButton}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setInvalidQuery(null);
                      setSearchSource(null);
                      setRiskFilter("ALL");
                      handleSelectCountry(countries[0]);
                    }}
                    className="rounded-2xl bg-white/80 hover:bg-white text-slate-700 ring-1 ring-slate-200/80 font-medium text-sm px-3.5 py-2.5 transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="size-3.5" /> Reset
                  </button>
                </div>
              </div>

              {/* Risk Band Filter Pills (Geopolitical Threat Triage) */}
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {(
                  [
                    { key: "ALL", label: `All (${countries.length})` },
                    {
                      key: "LOW",
                      label: `● Low (${countries.filter((c) => c.riskCategory === "LOW").length})`,
                    },
                    {
                      key: "ELEVATED",
                      label: `▲ Elevated (${countries.filter((c) => c.riskCategory === "ELEVATED").length})`,
                    },
                    {
                      key: "CRITICAL",
                      label: `◆ Critical (${countries.filter((c) => c.riskCategory === "CRITICAL").length})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setRiskFilter(tab.key)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                      riskFilter === tab.key
                        ? "bg-[#021B43] text-white shadow-xs"
                        : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/70"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
                <button
                  type="button"
                  aria-expanded={riskGuideOpen}
                  aria-controls="search-risk-guide"
                  onClick={() => setRiskGuideOpen((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:text-[#00968A] hover:bg-teal-50/70 ring-1 ring-slate-200/80 transition-colors"
                >
                  <Info className="size-3" />
                  Risk Level Guide
                </button>
              </div>

              {riskGuideOpen && (
                <div
                  id="search-risk-guide"
                  role="region"
                  aria-label="Risk Level Guide"
                  className="rounded-2xl bg-white/85 backdrop-blur-md p-3.5 ring-1 ring-slate-200/80 text-xs text-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-2"
                >
                  <div className="flex items-start gap-2">
                    <span className="font-mono text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md ring-1 ring-emerald-600/20 shrink-0">
                      ● L1
                    </span>
                    <span>
                      <strong className="text-slate-900">Low Risk</strong> —
                      Exercise normal precautions.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-mono text-[11px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md ring-1 ring-amber-600/20 shrink-0">
                      ▲ L2
                    </span>
                    <span>
                      <strong className="text-slate-900">Elevated</strong> —
                      Exercise increased caution.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-mono text-[11px] font-semibold text-amber-800 bg-amber-100/80 px-1.5 py-0.5 rounded-md ring-1 ring-amber-600/25 shrink-0">
                      ▲ L3
                    </span>
                    <span>
                      <strong className="text-slate-900">Elevated</strong> —
                      Reconsider non-essential travel.
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-mono text-[11px] font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded-md ring-1 ring-rose-600/20 shrink-0">
                      ◆ L4
                    </span>
                    <span>
                      <strong className="text-slate-900">Critical</strong> — Do
                      not travel; keep KBRI SOS ready.
                    </span>
                  </div>
                </div>
              )}

              {/* Quick-Select Country Chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {filteredCountries.map((c) => {
                  const chipStyle = getRiskStyle(c.riskLevel);
                  const isActive = c.id === selectedId && !invalidQuery;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCountry(c)}
                      className={`rounded-xl text-xs font-medium px-3 py-1.5 transition-all inline-flex items-center gap-1.5 ${
                        isActive ? chipStyle.chipActive : chipStyle.chipIdle
                      }`}
                    >
                      <span
                        className={`font-mono text-[10px] font-semibold ${
                          isActive ? "text-white/95" : chipStyle.chipCode
                        }`}
                      >
                        {chipStyle.glyph} L{c.riskLevel}
                      </span>
                      <span>{isId ? c.nameId : c.nameEn}</span>
                    </button>
                  );
                })}
              </div>

              <p
                id="search-status"
                role="status"
                aria-live="polite"
                className="text-xs text-slate-500 min-h-4"
              >
                {searching
                  ? isId
                    ? "Memeriksa profil keamanan…"
                    : "Checking safety profile…"
                  : searchSource === "postgresql" || searchSource === "demo-seed"
                    ? isId
                      ? `Menampilkan profil keamanan terbaru untuk ${activeCountry.nameId}.`
                      : `Showing latest safety profile for ${activeCountry.nameEn}.`
                    : searchSource === "local-fallback"
                      ? isId
                        ? "Menampilkan profil keamanan luring."
                        : "Showing offline safety profile."
                      : ""}
              </p>
            </form>
            </section>

            {/* Interactive Regional Risk Map */}
        <section id="map-section" className="sentinel-no-print sentinel-glass rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <Globe className="size-5 text-[#00968A]" />{" "}
                {isId
                  ? "Peta Risiko Regional Interaktif"
                  : "Interactive Regional Risk Map"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {isId
                  ? "Arahkan kursor ke penanda untuk melihat pratinjau destinasi atau klik untuk memeriksa buletin KBRI lengkap."
                  : "Hover over any marker to preview destination imagery or click to inspect full KBRI advisories."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <button
                type="button"
                onClick={resetWorldView}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#021B43] text-white hover:bg-[#032863] transition-colors shadow-xs"
              >
                <Compass className="size-3.5" /> {t.platform.resetView}
              </button>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50/90 text-emerald-900 ring-1 ring-emerald-600/20">
                <span className="text-emerald-600 text-[10px]">●</span>
                <span className="font-mono text-[11px] font-semibold">L1</span>
                {isId ? "Risiko Rendah" : "Low Risk"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-50/90 text-amber-900 ring-1 ring-amber-600/20">
                <span className="text-amber-600 text-[10px]">▲</span>
                <span className="font-mono text-[11px] font-semibold">
                  L2–L3
                </span>
                {isId ? "Waspada" : "Elevated"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-50/90 text-rose-900 ring-1 ring-rose-600/20">
                <span className="text-rose-600 text-[10px]">◆</span>
                <span className="font-mono text-[11px] font-semibold">L4</span>
                {isId ? "Kritis" : "Critical"}
              </span>
              <button
                type="button"
                aria-expanded={mapRiskGuideOpen}
                aria-controls="map-risk-guide"
                onClick={() => setMapRiskGuideOpen((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/80 text-slate-600 hover:text-[#00968A] ring-1 ring-slate-200/80 transition-colors"
              >
                <Info className="size-3.5" />
                <span>{isId ? "Apa arti L1–L4?" : "What do L1–L4 mean?"}</span>
              </button>
            </div>
          </div>

          {mapRiskGuideOpen && (
            <div
              id="map-risk-guide"
              role="region"
              aria-label={t.risk.guideTitle}
              className="rounded-2xl bg-white/85 backdrop-blur-md p-3.5 ring-1 ring-slate-200/80 text-xs text-slate-700 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
            >
              <div>
                <span className="font-mono font-semibold text-emerald-700">
                  ● L1 —
                </span>{" "}
                {t.risk.guideL1}
              </div>
              <div>
                <span className="font-mono font-semibold text-amber-700">
                  ▲ L2 —
                </span>{" "}
                {t.risk.guideL2}
              </div>
              <div>
                <span className="font-mono font-semibold text-amber-800">
                  ▲ L3 —
                </span>{" "}
                {t.risk.guideL3}
              </div>
              <div>
                <span className="font-mono font-semibold text-rose-700">
                  ◆ L4 —
                </span>{" "}
                {t.risk.guideL4}
              </div>
            </div>
          )}

          <div className="relative h-[450px] w-full rounded-2xl overflow-hidden ring-1 ring-slate-900/10 shadow-lg bg-[#020817]">
            {/* Floating Glass Telemetry Overlay */}
            <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-2.5 rounded-2xl bg-[#021B43]/75 backdrop-blur-md px-3.5 py-2 text-xs text-white border border-white/15 shadow-lg">
              <span className="font-mono text-[11px] font-semibold text-teal-300">
                {activeTheme.glyph} {activeTheme.code}
              </span>
              <span className="font-semibold">
                {isId ? activeCountry.nameId : activeCountry.nameEn}
              </span>
              <span className="hidden sm:inline font-mono text-[10px] text-slate-300">
                {activeCountry.lat.toFixed(2)}°, {activeCountry.lng.toFixed(2)}°
              </span>
            </div>
            {/* Globe / 2D, Reset North & Zoom Controls */}
            <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setMapProjection((prev) => (prev === "globe" ? "mercator" : "globe"))
                }
                aria-label={
                  mapProjection === "globe"
                    ? isId
                      ? "Ubah ke peta datar 2D"
                      : "Switch to 2D flat map"
                    : isId
                      ? "Ubah ke bola dunia 3D"
                      : "Switch to 3D globe"
                }
                title={
                  mapProjection === "globe"
                    ? isId
                      ? "Peta datar 2D"
                      : "2D flat map"
                    : isId
                      ? "Bola dunia 3D"
                      : "3D globe"
                }
                className="flex h-8 items-center gap-1.5 rounded-full bg-[#021B43]/80 backdrop-blur-md px-3 text-[11px] font-semibold text-white border border-white/15 shadow-lg transition hover:bg-[#021B43] cursor-pointer"
              >
                <Globe className="size-3.5 text-teal-300" />
                <span>{mapProjection === "globe" ? "3D" : "2D"}</span>
              </button>
              <button
                type="button"
                onClick={() => mapRef.current?.resetNorthPitch({ duration: 600 })}
                aria-label={isId ? "Reset arah utara" : "Reset north orientation"}
                title={isId ? "Reset arah utara" : "Reset north"}
                className="flex size-8 items-center justify-center rounded-full bg-[#021B43]/80 backdrop-blur-md text-white border border-white/15 shadow-lg transition hover:bg-[#021B43] cursor-pointer"
              >
                <Compass className="size-3.5 text-teal-300" />
              </button>
              <button
                type="button"
                onClick={() => mapRef.current?.zoomOut({ duration: 250 })}
                aria-label={isId ? "Perkecil peta" : "Zoom out"}
                title={isId ? "Perkecil" : "Zoom out"}
                className="flex size-8 items-center justify-center rounded-full bg-[#021B43]/80 backdrop-blur-md text-white border border-white/15 shadow-lg transition hover:bg-[#021B43] cursor-pointer"
              >
                <Minus className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => mapRef.current?.zoomIn({ duration: 250 })}
                aria-label={isId ? "Perbesar peta" : "Zoom in"}
                title={isId ? "Perbesar" : "Zoom in"}
                className="flex size-8 items-center justify-center rounded-full bg-[#021B43]/80 backdrop-blur-md text-white border border-white/15 shadow-lg transition hover:bg-[#021B43] cursor-pointer"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
            <Map
              ref={mapRef}
              theme="dark"
              projection={mapProjection}
              spaceBackdrop
              viewport={viewport}
              onViewportChange={setViewport}
            >
              <RiskClusterLayer
                countries={countries}
                selectedId={selectedId}
                hasInvalidQuery={Boolean(invalidQuery)}
                isId={isId}
                onSelectCountry={handleSelectCountry}
              />
            </Map>
          </div>
        </section>

        {/* Destination Search Results */}
        {invalidQuery ? (
          <section className="sentinel-glass rounded-3xl p-6 ring-1 ring-amber-400/70 border-l-4 border-l-amber-500 space-y-4">
            <div className="space-y-1.5">
              <h3 className="text-xl font-bold tracking-tight text-slate-900">
                We couldn&apos;t find &ldquo;{invalidQuery}&rdquo; in our covered
                destinations
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                SENTINEL currently provides verified KBRI advisories for{" "}
                {countries.length} priority destinations for Indonesian
                travelers. Try resetting your search or pick one of the covered
                countries below.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setInvalidQuery(null);
                  setSearchSource(null);
                  setRiskFilter("ALL");
                  handleSelectCountry(countries[0]);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#021B43] hover:bg-[#032863] text-white text-xs font-semibold px-3.5 py-2 transition-colors"
              >
                <RotateCcw className="size-3.5" /> Reset Search
              </button>
              {countries.slice(0, 5).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setSearchQuery(c.nameEn);
                    setSearchSource(null);
                    handleSelectCountry(c);
                  }}
                  className="rounded-xl bg-white/85 hover:bg-teal-50 hover:text-[#00968A] text-slate-700 ring-1 ring-slate-200/80 text-xs font-medium px-3 py-2 transition-colors"
                >
                  {c.nameEn}
                </button>
              ))}
            </div>
          </section>
        ) : (
          <section className="space-y-6">
            {/* Dynamic Risk Banner */}
            <div
              className={`sentinel-no-print rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 ${activeTheme.bannerBg}`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`p-3.5 rounded-2xl shrink-0 ${activeTheme.iconWrap}`}
                >
                  <ActiveIcon className="size-6" />
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full ${activeTheme.badgeBg}`}
                    >
                      {activeTheme.glyph} [{activeTheme.code}] {activeTheme.badge}
                    </span>
                    <span
                      className={`text-xs font-semibold uppercase tracking-wider ${activeTheme.subText}`}
                    >
                      {activeTheme.sub}
                    </span>
                    <span className="font-mono text-[11px] text-slate-600 inline-flex items-center gap-1.5">
                      <span>• ISO: {activeCountry.iso}</span>
                      <span>•</span>
                      <Clock className="size-3 text-[#00968A]" />
                      <span>
                        {t.platform.lastUpdated}: {formatUpdatedLabel(activeCountry.lastUpdated)}
                      </span>
                    </span>
                    <span
                      className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full ring-1 ${
                        activeCountry.feedStatus === "live"
                          ? "bg-emerald-50 text-emerald-800 ring-emerald-600/25"
                          : activeCountry.feedStatus === "cached"
                            ? "bg-sky-50 text-sky-800 ring-sky-600/25"
                            : "bg-white/70 text-slate-600 ring-slate-300/80"
                      }`}
                    >
                      {activeCountry.feedStatus === "live"
                        ? isId
                          ? "API Risiko Langsung"
                          : "Live Risk API"
                        : activeCountry.feedStatus === "cached"
                          ? isId
                            ? "Feed API Ter-cache"
                            : "Cached API Feed"
                          : isId
                            ? "Data Terkurasi"
                            : "Curated Seed"}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-slate-900">
                    {isId ? activeCountry.nameId : activeCountry.nameEn} (
                    {isId ? activeCountry.nameEn : activeCountry.nameId}) —{" "}
                    <span className="font-medium text-slate-600">
                      {isId ? "Ibu Kota" : "Capital"}: {activeCountry.capital}
                    </span>
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">
                    {(isId && DESTINATION_TRANSLATIONS_ID[activeCountry.id]?.summary) ||
                      activeCountry.summary}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                {role !== "admin" && (
                  <button
                    id="save-watchlist-btn"
                    type="button"
                    onClick={() => toggleWatchlist(activeCountry.id)}
                    className="bg-white text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50 text-xs font-semibold px-4 py-2.5 rounded-xl shadow-2xs transition-colors inline-flex items-center gap-2"
                  >
                    <Bookmark className="size-4 text-teal-600" />
                    {!sessionUser
                      ? isId
                        ? "Masuk untuk Simpan"
                        : "Log in to Save"
                      : watchlist.includes(activeCountry.id)
                        ? isId
                          ? "Tersimpan di Pantau"
                          : "Saved in Watchlist"
                        : t.platform.saveToWatchlist}
                  </button>
                )}
                {activeCountry.riskLevel === 4 && (
                  <a
                    href="#kbri-card"
                    className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl inline-flex items-center gap-2 shadow-sm shadow-rose-600/20 transition-colors"
                  >
                    <PhoneCall className="size-4" />{" "}
                    {isId ? "Tautan SOS KBRI" : "SOS Embassy Link (KBRI)"}
                  </a>
                )}
              </div>
            </div>

            {/* Alerts & KBRI Contacts Grid */}
            <div id="advisories-section" className="sentinel-no-print grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Active Safety Bulletins */}
              <div className="lg:col-span-2 sentinel-glass rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                  <h4 className="text-base font-bold tracking-tight text-slate-900">
                    {t.platform.advisoriesTitle}
                  </h4>
                  <span className="font-mono text-xs text-slate-500">
                    {activeCountry.alerts.length}{" "}
                    {isId ? "Buletin Aktif" : "Active Advisory"}
                  </span>
                </div>
                <div className="space-y-3">
                  {activeCountry.alerts.map((al) => {
                    const idAlert = isId
                      ? DESTINATION_TRANSLATIONS_ID[activeCountry.id]?.alerts[al.id]
                      : undefined;
                    return (
                      <div
                        key={al.id}
                        className="p-4 rounded-2xl bg-white/50 backdrop-blur-md ring-1 ring-white/80 border-l-4 border-l-[#00968A] space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider bg-white text-slate-800 px-2 py-0.5 rounded-md ring-1 ring-slate-200">
                            {al.severity}
                          </span>
                          <span className="font-mono text-xs text-slate-500">
                            {al.date}
                          </span>
                        </div>
                        <p className="font-bold text-sm text-slate-900">
                          {idAlert?.title ?? al.title}
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {idAlert?.detail ?? al.detail}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Diplomatic Protection (KBRI) Card */}
              <div
                id="kbri-card"
                className="sentinel-glass rounded-3xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg ring-1 ring-teal-600/20">
                      {isId
                        ? "Perlindungan Diplomatik (WNI)"
                        : "Diplomatic Protection (WNI)"}
                    </span>
                    <div className="p-2 rounded-lg bg-teal-50 text-teal-700">
                      <Building2 className="size-4" />
                    </div>
                  </div>
                  <div>
                    <p className="font-bold text-sm text-slate-900">
                      {localizedEmbassy.missionName}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {localizedEmbassy.address}
                    </p>
                  </div>
                </div>

                <div className="p-3.5 bg-white/50 backdrop-blur-md rounded-2xl ring-1 ring-white/80 font-mono text-xs space-y-1.5">
                  <p className="font-semibold text-slate-900">
                    Hotline: {localizedEmbassy.hotline}
                  </p>
                  <p className="text-slate-600">
                    {localizedEmbassy.localEmergency}
                  </p>
                  <p className="text-teal-700 font-medium break-all">
                    {localizedEmbassy.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Clickable Verification Sources (Automated Official Feeds + Admin Curated) */}
            <div className="sentinel-no-print sentinel-glass rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 pb-3">
                <div>
                  <h4 className="text-base font-bold tracking-tight text-slate-900">
                    {isId
                      ? "Sumber Verifikasi Resmi"
                      : "Official Verification Sources"}
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {isId
                      ? "Klik sumber di bawah untuk memverifikasi imbauan perjalanan langsung dari portal resmi pemerintah dan diplomatik."
                      : "Click any source below to verify travel advisories directly from government and diplomatic portals."}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-slate-600 inline-flex items-center gap-1.5">
                  <Clock className="size-3.5 text-[#00968A]" />
                  {lastSyncedAt
                    ? `${isId ? "Disinkronkan" : "Synced"}: ${formatUpdatedLabel(lastSyncedAt)}`
                    : `${t.platform.lastUpdated}: ${formatUpdatedLabel(activeCountry.lastUpdated)}`}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {(activeCountry.sources && activeCountry.sources.length > 0
                  ? activeCountry.sources
                  : [
                      {
                        id: `kemlu-fallback-${activeCountry.id}`,
                        name: "Kemlu RI — Peduli WNI Portal",
                        url: "https://peduliwni.kemlu.go.id/",
                        origin: "AUTOMATED" as const,
                        publishedAt: activeCountry.lastUpdated,
                        fetchedAt: activeCountry.lastUpdated,
                      },
                    ]
                ).map((src) => (
                  <div
                    key={src.id}
                    className="flex items-start justify-between gap-2 rounded-2xl bg-white/55 backdrop-blur-md p-3.5 ring-1 ring-white/80 hover:bg-white/80 transition-all"
                  >
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-w-0 flex-1 group space-y-1"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[#021B43] group-hover:text-[#00968A] truncate transition-colors">
                          {src.name}
                        </span>
                        <ExternalLink className="size-3.5 text-[#00968A] shrink-0" />
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {src.url}
                      </p>
                      <div className="flex items-center gap-2 pt-0.5">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ring-1 ${
                            src.origin === "ADMIN"
                              ? "bg-teal-50 text-teal-800 ring-teal-600/20"
                              : "bg-slate-100/90 text-slate-700 ring-slate-300/70"
                          }`}
                        >
                          {src.origin === "ADMIN"
                            ? isId
                              ? "Terverifikasi Admin"
                              : "Admin Verified"
                            : isId
                              ? "Feed Otomatis"
                              : "Automated Feed"}
                        </span>
                        {src.publishedAt && (
                          <span className="text-[10px] text-slate-500">
                            {formatUpdatedLabel(src.publishedAt)}
                          </span>
                        )}
                      </div>
                    </a>
                    {role === "admin" && src.origin === "ADMIN" && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSource(src.id)}
                        aria-label={`Remove ${src.name}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {role === "admin" && (
                <form
                  onSubmit={handleAddSource}
                  className="pt-3 border-t border-slate-200/60 flex flex-col sm:flex-row gap-2"
                >
                  <input
                    type="text"
                    value={newSourceName}
                    onChange={(e) => setNewSourceName(e.target.value)}
                    placeholder="Source title (e.g., KBRI Tokyo Notice)"
                    className="sm:w-64 rounded-xl border border-white/80 bg-white/65 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-[#00968A]"
                  />
                  <input
                    type="url"
                    value={newSourceUrl}
                    onChange={(e) => setNewSourceUrl(e.target.value)}
                    placeholder="https://kemlu.go.id/..."
                    className="flex-1 rounded-xl border border-white/80 bg-white/65 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-500 focus:outline-none focus:bg-white focus:border-[#00968A]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#021B43] hover:bg-[#032863] text-white px-3.5 py-2 text-xs font-semibold transition-colors"
                  >
                    <Plus className="size-3.5" /> Add Source
                  </button>
                </form>
              )}
              {sourceError && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {sourceError}
                </p>
              )}
            </div>

            <DocumentChecklist
              countryIsoOrId={activeCountry.id}
              countryName={activeCountry.nameEn}
              countryNameId={activeCountry.nameId}
              riskLevel={activeCountry.riskLevel}
              embassy={activeCountry.embassy}
              documents={getRequiredDocumentsForCountry(
                activeCountry.id || activeCountry.iso || activeCountry.nameEn,
              )}
            />
          </section>
        )}
      </main>

      {/* Non-Disruptive Floating Watchlist Sidebar (Overlay, zero widget reflow) */}
      {watchlistOpen && (
        <div
          className="sentinel-no-print fixed inset-0 z-50 flex justify-end bg-[#021B43]/20 backdrop-blur-[2px] animate-in fade-in duration-150"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setWatchlistOpen(false);
          }}
        >
          <aside
            aria-label={t.platform.watchlistTitle}
            className="w-full max-w-sm h-full bg-[#f7f4ec]/95 backdrop-blur-2xl border-l border-white/80 shadow-2xl p-5 flex flex-col animate-in slide-in-from-right-6 duration-200"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/70">
              <div className="flex items-center gap-2 min-w-0">
                <Bookmark className="size-4 text-[#00968A] shrink-0" />
                <h2 className="text-sm font-bold tracking-tight text-slate-900 truncate">
                  {t.platform.watchlistTitle}
                </h2>
                <span className="font-mono text-[11px] font-semibold bg-white text-slate-700 px-2 py-0.5 rounded-full ring-1 ring-slate-200/80 shrink-0">
                  {canUseWatchlist ? watchlist.length : 0}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setWatchlistOpen(false)}
                aria-label={isId ? "Tutup Daftar Pantau" : "Close Watchlist"}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-slate-900 transition-colors shrink-0"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-2.5 pr-1">
              {!canUseWatchlist ? (
                <div className="text-xs text-slate-700 bg-white/60 border border-dashed border-slate-300/80 rounded-2xl p-4 space-y-2.5">
                  <p className="leading-relaxed">
                    {sessionUser
                      ? isId
                        ? "Daftar Pantau adalah fitur Pelancong. Administrator mengelola buletin destinasi."
                        : "The Saved Watchlist is a Traveler feature. Administrators manage destination advisories instead."
                      : t.platform.watchlistSignInHint}
                  </p>
                  {!sessionUser && (
                    <button
                      id="watchlist-login-btn"
                      type="button"
                      onClick={() => {
                        setWatchlistOpen(false);
                        setLoginOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 text-[#00968A] font-semibold hover:text-teal-800 hover:underline"
                    >
                      <LogIn className="size-3.5" /> {t.auth.logIn}
                    </button>
                  )}
                </div>
              ) : watchlist.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  {t.platform.watchlistEmpty}
                </p>
              ) : (
                watchlist.map((wId) => {
                  const item = countries.find((c) => c.id === wId);
                  if (!item) return null;
                  const itemStyle = getRiskStyle(item.riskLevel);
                  const note = watchlistNotes[item.id];
                  const isEditing = editingNoteId === item.id;
                  const isActive = item.id === selectedId && !invalidQuery;
                  return (
                    <div
                      key={item.id}
                      className={`text-xs backdrop-blur-md px-3 py-2.5 rounded-2xl transition-all space-y-1.5 ${
                        isActive
                          ? "bg-white ring-2 ring-[#00968A]/45 shadow-xs"
                          : "bg-white/70 hover:bg-white ring-1 ring-slate-200/70"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectCountry(item);
                            setWatchlistOpen(false);
                          }}
                          className="font-semibold text-slate-800 text-left hover:text-[#00968A] inline-flex items-center gap-2 min-w-0"
                        >
                          <span
                            className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${itemStyle.badgeBg}`}
                          >
                            {itemStyle.glyph} L{item.riskLevel}
                          </span>
                          <span className="truncate">
                            {isId ? item.nameId : item.nameEn}{" "}
                            <span className="text-slate-400 font-normal">
                              ({isId ? item.nameEn : item.nameId})
                            </span>
                          </span>
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingNoteId(isEditing ? null : item.id);
                              setNoteDraft(note ?? "");
                            }}
                            className="text-[10px] font-semibold text-slate-500 hover:text-[#00968A] px-1.5 py-0.5 rounded-md hover:bg-teal-50 transition-colors"
                          >
                            {note
                              ? t.platform.editNote
                              : `+ ${t.platform.addNote}`}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWatchlist(item.id)}
                            className="text-slate-400 hover:text-rose-600 font-semibold px-1.5 py-0.5 rounded-md hover:bg-rose-50 transition-colors"
                            aria-label={`Remove ${item.nameEn}`}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                      {isEditing ? (
                        <div className="flex gap-1.5 pt-1">
                          <input
                            type="text"
                            value={noteDraft}
                            maxLength={255}
                            onChange={(e) => setNoteDraft(e.target.value)}
                            placeholder={t.platform.notePlaceholder}
                            className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-800 focus:outline-none focus:border-[#00968A]"
                          />
                          <button
                            type="button"
                            onClick={() => saveWatchlistNote(item.id)}
                            className="rounded-lg bg-[#00968A] text-white px-2.5 py-1 text-[11px] font-semibold hover:brightness-105"
                          >
                            {t.platform.saveNote}
                          </button>
                        </div>
                      ) : (
                        note && (
                          <p className="text-[11px] text-slate-500 pl-1 break-words">
                            {isId ? "Catatan" : "Note"}: {note}
                          </p>
                        )
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <p className="text-[11px] text-slate-400 pt-3 border-t border-slate-200/70">
              {isId
                ? "Tersinkronisasi dengan penanda peta"
                : "Synchronized with MapLibre GL markers"}
            </p>
          </aside>
        </div>
      )}

      {/* Mobile Floating Glass Navigation Dock (Continuity / HCI) */}
      <nav
        aria-label="Quick section navigation"
        className="md:hidden fixed bottom-4 inset-x-4 z-30 flex items-center justify-around rounded-2xl bg-white/80 backdrop-blur-2xl border border-white/90 shadow-[0_12px_32px_rgba(2,27,67,0.14)] ring-1 ring-slate-900/5 px-2 py-2"
      >
        <a
          href="#search-section"
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold text-slate-700 hover:text-[#00968A]"
        >
          <Search className="size-4" />
          <span>{t.platform.navSearch}</span>
        </a>
        <a
          href="#map-section"
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold text-slate-700 hover:text-[#00968A]"
        >
          <Globe className="size-4" />
          <span>{t.platform.navMap}</span>
        </a>
        <a
          href="#advisories-section"
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold text-slate-700 hover:text-[#00968A]"
        >
          <ShieldAlert className="size-4" />
          <span>{t.platform.navAlerts}</span>
        </a>
        <a
          href="#checklist-section"
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold text-slate-700 hover:text-[#00968A]"
        >
          <CheckCircle2 className="size-4" />
          <span>{t.platform.navChecklist}</span>
        </a>
      </nav>
    </div>
  );
}