/**
 * SENTINEL — 20-Country High-Yield WNI Catalog & Entry Documents
 *
 * Country IDs (1..20) match `db/seed.sql` SERIAL order so PostgreSQL and
 * `demo-seed` fallback expose identical identifiers.
 * Note: `riskLevel` and `riskCategory` in this catalog serve strictly as
 * offline seed fallbacks when live multi-source advisory feeds are unreachable.
 */

import type {
  DestinationRow,
  EmergencyContactRow,
  RiskCategory,
  RiskLevel,
  SafetyAlertRow,
} from "./models";

export interface RequiredDocumentItem {
  id: string;
  label: string;
  category:
    | "Identity"
    | "Visa & Permit"
    | "Health & Insurance"
    | "Diplomatic & Travel";
  mandatory: boolean;
  minRiskLevel?: RiskLevel;
  note?: string;
  sourceUrl?: string;
  verifiedAt?: string;
}

export interface CatalogDestinationEntry {
  countryId: number;
  slug: string;
  iso2: string;
  iso3: string;
  countryName: string;
  nameId: string;
  aliases: string[];
  region: string;
  capital: string;
  riskLevel: RiskLevel;
  riskCategory: RiskCategory;
  lng: number;
  lat: number;
  imageUrl: string;
  lastUpdated: string;
  generalInfo: string;
  alert: {
    alertId: number;
    severity: "INFO" | "WARNING" | "CRITICAL";
    title: string;
    date: string;
    detail: string;
    sourceName: string;
    sourceUrl: string;
    verifiedAt: string;
  };
  embassy: {
    contactId: number;
    missionName: string;
    address: string;
    hotline: string;
    localEmergency: string;
    email: string;
    sourceUrl: string;
    verifiedAt: string;
  };
}

export const DESTINATION_CATALOG: CatalogDestinationEntry[] = [
  {
    countryId: 1,
    slug: "jpn",
    iso2: "JP",
    iso3: "JPN",
    countryName: "Japan",
    nameId: "Jepang",
    aliases: ["japan", "jepang", "nihon", "jpn", "jp"],
    region: "East Asia",
    capital: "Tokyo",
    riskLevel: 1,
    riskCategory: "LOW" as RiskCategory,
    lng: 139.6917,
    lat: 35.6895,
    imageUrl:
      "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Exercise normal safety precautions. Japan maintains very low violent crime rates and high public transport reliability for WNI travelers.",
    alert: {
      alertId: 1,
      severity: "INFO",
      title: "Seismic & Tsunami Preparedness Protocol",
      date: "2026-10-15",
      detail:
        "Monitor Japan Meteorological Agency (JMA) advisories and local ward evacuation signs.",
      sourceName: "Japan Meteorological Agency (JMA)",
      sourceUrl: "https://www.jma.go.jp/jma/indexe.html",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 1,
      missionName: "KBRI Tokyo (Embassy of Indonesia in Japan)",
      address: "5-2-9 Higashi-Gotanda, Shinagawa-ku, Tokyo 141-0022",
      hotline: "+81-3-3441-4201 / +81-80-3506-8612 (Hotline WNI)",
      localEmergency: "Police: 110 | Ambulance/Fire: 119",
      email: "tokyo.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/tokyo",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 2,
    slug: "sgp",
    iso2: "SG",
    iso3: "SGP",
    countryName: "Singapore",
    nameId: "Singapura",
    aliases: ["singapore", "singapura", "sgp", "sg"],
    region: "Southeast Asia",
    capital: "Singapore",
    riskLevel: 1,
    riskCategory: "LOW" as RiskCategory,
    lng: 103.8198,
    lat: 1.3521,
    imageUrl:
      "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Exercise normal precautions. Singapore enforces strict public order regulations and maintains very low crime rates.",
    alert: {
      alertId: 2,
      severity: "INFO",
      title: "Strict Customs & E-Vaporizer Prohibition",
      date: "2026-10-10",
      detail:
        "Importing e-cigarettes/vapes or controlled medications without prior permit carries strict penalties.",
      sourceName: "Immigration & Checkpoints Authority (ICA)",
      sourceUrl: "https://www.ica.gov.sg/enter-transit-depart",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 2,
      missionName: "KBRI Singapura (Embassy of Indonesia in Singapore)",
      address: "7 Chatsworth Road, Singapore 249761",
      hotline: "+65-6737-7422 / +65-9295-3964 (Hotline WNI)",
      localEmergency: "Police: 999 | Ambulance/Fire: 995",
      email: "singapura.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/singapore",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 3,
    slug: "mys",
    iso2: "MY",
    iso3: "MYS",
    countryName: "Malaysia",
    nameId: "Malaysia",
    aliases: ["malaysia", "mys", "my", "kl", "kuala lumpur"],
    region: "Southeast Asia",
    capital: "Kuala Lumpur",
    riskLevel: 1,
    riskCategory: "LOW" as RiskCategory,
    lng: 101.6869,
    lat: 3.139,
    imageUrl:
      "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Exercise normal precautions. Major urban corridors are stable; exercise maritime caution off eastern Sabah and safeguard travel documents.",
    alert: {
      alertId: 3,
      severity: "INFO",
      title: "MDAC Arrival Declaration & Eastern Sabah Maritime Zone",
      date: "2026-10-18",
      detail:
        "Submit the Malaysia Digital Arrival Card (MDAC) within 3 days before arrival and exercise caution in eastern Sabah coastal waters.",
      sourceName: "Immigration Department of Malaysia (JIM)",
      sourceUrl: "https://imigresen-online.imi.gov.my/mdac/main",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 3,
      missionName: "KBRI Kuala Lumpur (Embassy of Indonesia in Malaysia)",
      address: "233 Jalan Tun Razak, 50400 Kuala Lumpur",
      hotline: "+60-3-2116-4016 / +60-12-890-2416 (Hotline WNI)",
      localEmergency: "Emergency: 999 | Tourist Police: +60-3-2149-6590",
      email: "kualalumpur.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/kualalumpur",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 4,
    slug: "aus",
    iso2: "AU",
    iso3: "AUS",
    countryName: "Australia",
    nameId: "Australia",
    aliases: ["australia", "aus", "au"],
    region: "Oceania",
    capital: "Canberra",
    riskLevel: 1,
    riskCategory: "LOW" as RiskCategory,
    lng: 149.13,
    lat: -35.2809,
    imageUrl:
      "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Exercise normal precautions. Urban centers are safe; observe strict biosecurity rules and seasonal bushfire advisories.",
    alert: {
      alertId: 4,
      severity: "INFO",
      title: "Biosecurity & Coastal Rip Current Advisory",
      date: "2026-10-12",
      detail:
        "Declare all food/plant items at border control and swim only between patrolled beach flags.",
      sourceName: "Australian Border Force (ABF)",
      sourceUrl: "https://www.abf.gov.au/entering-and-leaving-australia",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 4,
      missionName: "KBRI Canberra (Embassy of Indonesia in Australia)",
      address: "8 Darwin Avenue, Yarralumla ACT 2600, Canberra",
      hotline: "+61-2-6250-8600 / +61-450-475-094 (Hotline WNI)",
      localEmergency: "Triple Zero: 000",
      email: "canberra.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/canberra",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 5,
    slug: "kor",
    iso2: "KR",
    iso3: "KOR",
    countryName: "South Korea",
    nameId: "Korea Selatan",
    aliases: ["south korea", "korea selatan", "korea", "korsel", "kor", "kr", "rok"],
    region: "East Asia",
    capital: "Seoul",
    riskLevel: 1,
    riskCategory: "LOW" as RiskCategory,
    lng: 126.978,
    lat: 37.5665,
    imageUrl:
      "https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Exercise normal safety precautions. South Korea maintains low violent crime; monitor civil defense alerts and avoid DMZ restricted zones.",
    alert: {
      alertId: 5,
      severity: "INFO",
      title: "K-ETA / Q-CODE & Inter-Korean Border Protocol",
      date: "2026-10-16",
      detail:
        "Verify visa or K-ETA requirements before departure and stay clear of unauthorized DMZ border areas.",
      sourceName: "Korea Immigration Service (HiKorea)",
      sourceUrl: "https://www.k-eta.go.kr/",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 5,
      missionName: "KBRI Seoul (Embassy of Indonesia in South Korea)",
      address: "380 Yeouidaebang-ro, Yeongdeungpo-gu, Seoul 07342",
      hotline: "+82-2-783-5675 / +82-10-5450-1945 (Hotline WNI)",
      localEmergency: "Police: 112 | Fire/Ambulance: 119",
      email: "seoul.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/seoul",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 6,
    slug: "twn",
    iso2: "TW",
    iso3: "TWN",
    countryName: "Taiwan",
    nameId: "Taiwan",
    aliases: ["taiwan", "twn", "tw", "taipei"],
    region: "East Asia",
    capital: "Taipei",
    riskLevel: 1,
    riskCategory: "LOW" as RiskCategory,
    lng: 121.5654,
    lat: 25.033,
    imageUrl:
      "https://images.unsplash.com/photo-1470004914212-05527e49370b?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Exercise normal precautions. Taiwan has low violent crime and strong emergency services; observe typhoon and earthquake alerts.",
    alert: {
      alertId: 6,
      severity: "INFO",
      title: "Typhoon & Seismic Preparedness (CWA)",
      date: "2026-10-15",
      detail:
        "Follow Central Weather Administration (CWA) typhoon alerts and mountain trail closures; register via KDEI Taipei.",
      sourceName: "Central Weather Administration Taiwan",
      sourceUrl: "https://www.cwa.gov.tw/eng/",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 6,
      missionName: "KDEI Taipei (Indonesian Economic & Trade Office)",
      address: "6F, No. 550 Rui Guang Road, Neihu District, Taipei 114",
      hotline: "+886-2-8752-6170 / +886-905-231-225 (Hotline WNI)",
      localEmergency: "Police: 110 | Ambulance/Fire: 119",
      email: "kdei@kdei-taipei.org",
      sourceUrl: "https://www.kdei-taipei.org/",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 7,
    slug: "hkg",
    iso2: "HK",
    iso3: "HKG",
    countryName: "Hong Kong",
    nameId: "Hong Kong",
    aliases: ["hong kong", "hongkong", "hkg", "hk"],
    region: "East Asia",
    capital: "Hong Kong",
    riskLevel: 1,
    riskCategory: "LOW" as RiskCategory,
    lng: 114.1694,
    lat: 22.3193,
    imageUrl:
      "https://images.unsplash.com/photo-1536599018102-9f803c140fc1?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Exercise normal precautions. Public transit is reliable and street crime is low; observe local laws and seasonal typhoon signals.",
    alert: {
      alertId: 7,
      severity: "INFO",
      title: "Visa-Free Entry & Typhoon Signal Compliance",
      date: "2026-10-14",
      detail:
        "Monitor Hong Kong Observatory (HKO) Signal 8+ notices and carry passport identification at all times.",
      sourceName: "Hong Kong Immigration Department",
      sourceUrl: "https://www.immd.gov.hk/eng/services/visas/visit-transit/visit-visa-entry-permit.html",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 7,
      missionName: "KJRI Hong Kong (Consulate General of Indonesia)",
      address: "127-129 Leighton Road, Causeway Bay, Hong Kong",
      hotline: "+852-3651-0200 / +852-5294-4184 (Hotline WNI)",
      localEmergency: "Emergency: 999",
      email: "hongkong.kjri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/hongkong",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 8,
    slug: "vnm",
    iso2: "VN",
    iso3: "VNM",
    countryName: "Vietnam",
    nameId: "Vietnam",
    aliases: ["vietnam", "vnm", "vn", "hanoi", "ho chi minh"],
    region: "Southeast Asia",
    capital: "Hanoi",
    riskLevel: 1,
    riskCategory: "LOW" as RiskCategory,
    lng: 105.8342,
    lat: 21.0278,
    imageUrl:
      "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Exercise normal precautions. Vietnam is welcoming for ASEAN travelers; watch for motorbike traffic and petty theft in crowded markets.",
    alert: {
      alertId: 8,
      severity: "INFO",
      title: "ASEAN Visa-Free Entry & Road Traffic Safety",
      date: "2026-10-15",
      detail:
        "WNI enjoy 30-day visa-free entry; use licensed taxis/ride-hailing and monitor typhoon advisories in central/northern provinces.",
      sourceName: "Vietnam Immigration Department",
      sourceUrl: "https://evisa.gov.vn/",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 8,
      missionName: "KBRI Hanoi (Embassy of Indonesia in Vietnam)",
      address: "50 Ngo Quyen Street, Hoan Kiem, Hanoi",
      hotline: "+84-24-3825-3353 / +84-90-419-2085 (Hotline WNI)",
      localEmergency: "Police: 113 | Fire: 114 | Ambulance: 115",
      email: "hanoi.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/hanoi",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 9,
    slug: "tha",
    iso2: "TH",
    iso3: "THA",
    countryName: "Thailand",
    nameId: "Thailand",
    aliases: ["thailand", "tha", "th", "muangthai", "bangkok"],
    region: "Southeast Asia",
    capital: "Bangkok",
    riskLevel: 2,
    riskCategory: "ELEVATED" as RiskCategory,
    lng: 100.5018,
    lat: 13.7563,
    imageUrl:
      "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-19",
    generalInfo:
      "Exercise increased caution due to periodic rallies in Bangkok and martial law restrictions in far southern border provinces.",
    alert: {
      alertId: 9,
      severity: "WARNING",
      title: "Southern Border Provinces Security Advisory",
      date: "2026-10-16",
      detail:
        "Avoid non-essential travel to Yala, Pattani, Narathiwat, and southern Songkhla provinces.",
      sourceName: "UK FCDO / Thai Immigration Bureau",
      sourceUrl: "https://www.gov.uk/foreign-travel-advice/thailand",
      verifiedAt: "2026-10-19T00:00:00.000Z",
    },
    embassy: {
      contactId: 9,
      missionName: "KBRI Bangkok (Embassy of Indonesia in Thailand)",
      address: "600-602 Phetchaburi Road, Ratchathewi, Bangkok 10400",
      hotline: "+66-2-252-3135 / +66-92-903-1103 (Hotline WNI)",
      localEmergency: "Police: 191 | Tourist Police: 1155",
      email: "bangkok.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/bangkok",
      verifiedAt: "2026-10-19T00:00:00.000Z",
    },
  },
  {
    countryId: 10,
    slug: "sau",
    iso2: "SA",
    iso3: "SAU",
    countryName: "Saudi Arabia",
    nameId: "Arab Saudi",
    aliases: ["saudi arabia", "arab saudi", "sau", "sa", "ksa", "mekah", "madinah", "riyadh", "jeddah"],
    region: "Middle East",
    capital: "Riyadh",
    riskLevel: 2,
    riskCategory: "ELEVATED" as RiskCategory,
    lng: 46.6753,
    lat: 24.7136,
    imageUrl:
      "https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Exercise increased caution due to regional security tensions near the Yemen border and strict pilgrim/Umrah visa compliance rules.",
    alert: {
      alertId: 10,
      severity: "WARNING",
      title: "Umrah/Hajj Visa Compliance & Southern Border Caution",
      date: "2026-10-18",
      detail:
        "Ensure valid Umrah/Hajj/Visit visas via Nusuk, avoid restricted southern border zones, and follow extreme heat safety guidance.",
      sourceName: "Saudi Ministry of Hajj & Umrah / Kemlu RI",
      sourceUrl: "https://visa.visitsaudi.com/",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 10,
      missionName: "KBRI Riyadh & KJRI Jeddah (Missions of Indonesia in Saudi Arabia)",
      address: "Diplomatic Quarter, Riyadh 11693 / Al-Mualifin St, Jeddah",
      hotline: "+966-11-488-2800 (Riyadh) / +966-50-360-9667 (KJRI Jeddah WNI)",
      localEmergency: "Unified Emergency: 911 | Police: 999 | Ambulance: 997",
      email: "riyadh.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/riyadh",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 11,
    slug: "are",
    iso2: "AE",
    iso3: "ARE",
    countryName: "United Arab Emirates",
    nameId: "Uni Emirat Arab",
    aliases: ["united arab emirates", "uni emirat arab", "uae", "uea", "are", "ae", "dubai", "abu dhabi"],
    region: "Middle East",
    capital: "Abu Dhabi",
    riskLevel: 1,
    riskCategory: "LOW" as RiskCategory,
    lng: 54.3773,
    lat: 24.4539,
    imageUrl:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Exercise normal precautions. Major transit hubs (Dubai, Abu Dhabi) maintain high security; comply with strict local medication and cyber laws.",
    alert: {
      alertId: 11,
      severity: "INFO",
      title: "Controlled Medication & Regional Airspace Notice",
      date: "2026-10-17",
      detail:
        "Obtain UAE Ministry of Health prior approval for prescription narcotics/psychotropics and monitor regional flight updates.",
      sourceName: "UAE ICP & Ministry of Health",
      sourceUrl: "https://icp.gov.ae/en/",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 11,
      missionName: "KBRI Abu Dhabi (Embassy of Indonesia in UAE)",
      address: "Zone 2, Sector 79, Villa 474, Abu Dhabi",
      hotline: "+971-2-445-4448 / +971-56-615-6259 (Hotline WNI)",
      localEmergency: "Police: 999 | Ambulance: 998",
      email: "abudhabi.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/abudhabi",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 12,
    slug: "fra",
    iso2: "FR",
    iso3: "FRA",
    countryName: "France",
    nameId: "Prancis",
    aliases: ["france", "prancis", "perancis", "fra", "fr", "paris"],
    region: "Western Europe",
    capital: "Paris",
    riskLevel: 2,
    riskCategory: "ELEVATED" as RiskCategory,
    lng: 2.3522,
    lat: 48.8566,
    imageUrl:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-19",
    generalInfo:
      "Exercise increased caution in France due to elevated Vigipirate security posture, urban demonstrations, and transit pickpocketing.",
    alert: {
      alertId: 12,
      severity: "WARNING",
      title: "Vigipirate Heightened Security Posture",
      date: "2026-10-18",
      detail:
        "Expect armed patrols and bag checks at major transport terminals, museums, and public squares.",
      sourceName: "France Diplomatie / Vigipirate",
      sourceUrl: "https://www.diplomatie.gouv.fr/en/",
      verifiedAt: "2026-10-19T00:00:00.000Z",
    },
    embassy: {
      contactId: 12,
      missionName: "KBRI Paris (Embassy of Indonesia in France)",
      address: "47-49 Rue Cortambert, 75116 Paris",
      hotline: "+33-1-45-03-07-60 / +33-6-21-12-21-09 (Hotline WNI)",
      localEmergency: "Police: 17 | EU Emergency: 112",
      email: "paris.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/paris",
      verifiedAt: "2026-10-19T00:00:00.000Z",
    },
  },
  {
    countryId: 13,
    slug: "gbr",
    iso2: "GB",
    iso3: "GBR",
    countryName: "United Kingdom",
    nameId: "Inggris",
    aliases: ["united kingdom", "inggris", "uk", "britain", "britania", "gbr", "gb", "london"],
    region: "Western Europe",
    capital: "London",
    riskLevel: 2,
    riskCategory: "ELEVATED" as RiskCategory,
    lng: -0.1276,
    lat: 51.5072,
    imageUrl:
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Exercise increased caution due to national terrorism threat posture and opportunistic phone snatching in central London.",
    alert: {
      alertId: 13,
      severity: "WARNING",
      title: "UK ETA Requirement & Urban Street Safety",
      date: "2026-10-18",
      detail:
        "Verify UK Visa / Electronic Travel Authorisation (ETA) rules before boarding and secure phones in crowded transit hubs.",
      sourceName: "UK Home Office (GOV.UK)",
      sourceUrl: "https://www.gov.uk/check-uk-visa",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 13,
      missionName: "KBRI London (Embassy of Indonesia in UK)",
      address: "30 Great Peter Street, London SW1P 2BU",
      hotline: "+44-20-7499-7661 / +44-7795-105-477 (Hotline WNI)",
      localEmergency: "Emergency: 999 / 112",
      email: "london.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/london",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 14,
    slug: "deu",
    iso2: "DE",
    iso3: "DEU",
    countryName: "Germany",
    nameId: "Jerman",
    aliases: ["germany", "jerman", "deutschland", "deu", "de", "berlin", "munich"],
    region: "Western Europe",
    capital: "Berlin",
    riskLevel: 1,
    riskCategory: "LOW" as RiskCategory,
    lng: 13.405,
    lat: 52.52,
    imageUrl:
      "https://images.unsplash.com/photo-1560969184-10fe8719e047?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Exercise normal precautions. Germany maintains high public infrastructure reliability; remain alert at major rail hubs and public events.",
    alert: {
      alertId: 14,
      severity: "INFO",
      title: "Schengen Border Spot Checks & Transit Security",
      date: "2026-10-15",
      detail:
        "Carry passport and Schengen visa/residence permit at land borders and major Deutsche Bahn stations.",
      sourceName: "German Federal Foreign Office",
      sourceUrl: "https://www.auswaertiges-amt.de/en",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 14,
      missionName: "KBRI Berlin (Embassy of Indonesia in Germany)",
      address: "Lehrter Strasse 16-17, 10557 Berlin",
      hotline: "+49-30-478-070 / +49-152-2469-9439 (Hotline WNI)",
      localEmergency: "Police: 110 | Fire/Medical: 112",
      email: "berlin.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/berlin",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 15,
    slug: "usa",
    iso2: "US",
    iso3: "USA",
    countryName: "United States",
    nameId: "Amerika Serikat",
    aliases: ["united states", "amerika serikat", "usa", "us", "america", "as", "amerika"],
    region: "North America",
    capital: "Washington, D.C.",
    riskLevel: 1,
    riskCategory: "LOW" as RiskCategory,
    lng: -77.0369,
    lat: 38.9072,
    imageUrl:
      "https://images.unsplash.com/photo-1485738422979-f5c462d49f74?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Exercise normal precautions. Observe local urban safety guidance, severe weather alerts, and strict U.S. CBP entry interview rules.",
    alert: {
      alertId: 15,
      severity: "INFO",
      title: "CBP Entry Compliance & Severe Weather Advisories",
      date: "2026-10-16",
      detail:
        "Carry printed proof of accommodation, return flights, and valid B1/B2/F1 visa documentation at U.S. ports of entry.",
      sourceName: "U.S. Customs and Border Protection (CBP)",
      sourceUrl: "https://www.cbp.gov/travel/international-visitors",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 15,
      missionName: "KBRI Washington, D.C. (Embassy of Indonesia in USA)",
      address: "2020 Massachusetts Avenue NW, Washington, D.C. 20036",
      hotline: "+1-202-775-5200 / +1-202-569-7996 (Hotline WNI)",
      localEmergency: "Emergency: 911",
      email: "washington.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/washington",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 16,
    slug: "tur",
    iso2: "TR",
    iso3: "TUR",
    countryName: "Turkey",
    nameId: "Turki",
    aliases: ["turkey", "turkiye", "turki", "tur", "tr", "istanbul", "ankara"],
    region: "Eurasia",
    capital: "Ankara",
    riskLevel: 3,
    riskCategory: "ELEVATED" as RiskCategory,
    lng: 32.8597,
    lat: 39.9334,
    imageUrl:
      "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Reconsider travel to southeastern border zones and exercise increased caution nationwide due to security operations and seismic risk.",
    alert: {
      alertId: 16,
      severity: "WARNING",
      title: "Restricted 10-km Syrian Border Zone",
      date: "2026-10-17",
      detail:
        "Avoid travel near Hatay, Kilis, Gaziantep, Sanliurfa, and Mardin border zones.",
      sourceName: "U.S. Dept. of State / UK FCDO",
      sourceUrl: "https://www.gov.uk/foreign-travel-advice/turkey",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 16,
      missionName: "KBRI Ankara (Embassy of Indonesia in Turkey)",
      address: "Prof. Dr. Aziz Sancar Cd. No.10, Cankaya, Ankara",
      hotline: "+90-312-438-2190 / +90-532-135-2298 (Hotline WNI)",
      localEmergency: "Emergency: 112",
      email: "ankara.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/ankara",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 17,
    slug: "egy",
    iso2: "EG",
    iso3: "EGY",
    countryName: "Egypt",
    nameId: "Mesir",
    aliases: ["egypt", "mesir", "egy", "eg", "cairo", "kairo"],
    region: "North Africa",
    capital: "Cairo",
    riskLevel: 3,
    riskCategory: "ELEVATED" as RiskCategory,
    lng: 31.2357,
    lat: 30.0444,
    imageUrl:
      "https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-20",
    generalInfo:
      "Reconsider travel to North Sinai and Western Desert border corridors due to militant operations and military exclusion zones.",
    alert: {
      alertId: 17,
      severity: "WARNING",
      title: "North Sinai & Western Desert Exclusion Zones",
      date: "2026-10-19",
      detail:
        "Civilian travel to North Sinai and Libyan border corridors is strictly prohibited.",
      sourceName: "UK FCDO Travel Advice (Egypt)",
      sourceUrl: "https://www.gov.uk/foreign-travel-advice/egypt",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
    embassy: {
      contactId: 17,
      missionName: "KBRI Kairo (Embassy of Indonesia in Egypt)",
      address: "13 Aisha El-Taimouria, Garden City, Cairo",
      hotline: "+20-2-2794-7200 / +20-10-2222-9989 (Hotline WNI)",
      localEmergency: "Police: 122 | Tourist Police: 126",
      email: "cairo.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/cairo",
      verifiedAt: "2026-10-20T00:00:00.000Z",
    },
  },
  {
    countryId: 18,
    slug: "syr",
    iso2: "SY",
    iso3: "SYR",
    countryName: "Syria",
    nameId: "Suriah",
    aliases: ["syria", "suriah", "syr", "sy", "damascus"],
    region: "Middle East",
    capital: "Damascus",
    riskLevel: 4,
    riskCategory: "CRITICAL" as RiskCategory,
    lng: 36.2765,
    lat: 33.5138,
    imageUrl:
      "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-21",
    generalInfo:
      "DO NOT TRAVEL. Ongoing armed hostilities, airstrikes, unexploded ordnance, and severe infrastructure damage.",
    alert: {
      alertId: 18,
      severity: "CRITICAL",
      title: "CRITICAL: Active Armed Conflict & Mandatory Registration",
      date: "2026-10-21",
      detail:
        "All WNI remaining in Syria must maintain daily contact with the KBRI Damascus Protection Task Force.",
      sourceName: "Kemlu RI — Peduli WNI & KBRI Damaskus",
      sourceUrl: "https://kemlu.go.id/damascus",
      verifiedAt: "2026-10-21T00:00:00.000Z",
    },
    embassy: {
      contactId: 18,
      missionName: "KBRI Damaskus (Embassy of Indonesia in Syria)",
      address: "Al-Mazzeh Eastern Villas, Damascus",
      hotline: "+963-11-611-9630 / +963-954-444-810 (SOS WNI)",
      localEmergency: "Damascus Emergency: 112 / 110",
      email: "damascus.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/damascus",
      verifiedAt: "2026-10-21T00:00:00.000Z",
    },
  },
  {
    countryId: 19,
    slug: "yem",
    iso2: "YE",
    iso3: "YEM",
    countryName: "Yemen",
    nameId: "Yaman",
    aliases: ["yemen", "yaman", "yem", "ye", "sanaa"],
    region: "Middle East",
    capital: "Sanaa",
    riskLevel: 4,
    riskCategory: "CRITICAL" as RiskCategory,
    lng: 44.191,
    lat: 15.3694,
    imageUrl:
      "https://images.unsplash.com/photo-1547234935-80c7145ec969?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-21",
    generalInfo:
      "DO NOT TRAVEL. Active military conflict, Red Sea maritime/aerial strikes, landmines, and acute humanitarian crisis.",
    alert: {
      alertId: 19,
      severity: "CRITICAL",
      title: "CRITICAL: Aerial Strike Hazard & Evacuation Corridor",
      date: "2026-10-21",
      detail:
        "Coordinate overland evacuation clearance via KBRI Muscat (Oman).",
      sourceName: "UK FCDO / KBRI Muscat (Accredited to Yemen)",
      sourceUrl: "https://www.gov.uk/foreign-travel-advice/yemen",
      verifiedAt: "2026-10-21T00:00:00.000Z",
    },
    embassy: {
      contactId: 19,
      missionName: "KBRI Muscat (Accredited to Yemen)",
      address: "Way 3017, Shatti Al Qurum, Muscat, Oman",
      hotline: "+968-2469-1050 / +968-9600-0210 (SOS WNI)",
      localEmergency: "Sanaa Emergency: 199",
      email: "muscat.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/muscat",
      verifiedAt: "2026-10-21T00:00:00.000Z",
    },
  },
  {
    countryId: 20,
    slug: "sdn",
    iso2: "SD",
    iso3: "SDN",
    countryName: "Sudan",
    nameId: "Sudan",
    aliases: ["sudan", "sdn", "sd", "khartoum"],
    region: "North Africa",
    capital: "Khartoum",
    riskLevel: 4,
    riskCategory: "CRITICAL" as RiskCategory,
    lng: 32.5599,
    lat: 15.5007,
    imageUrl:
      "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=400&q=80",
    lastUpdated: "2026-10-21",
    generalInfo:
      "DO NOT TRAVEL. Armed conflict across Khartoum and Darfur, disrupted airspace, and severely limited consular access.",
    alert: {
      alertId: 20,
      severity: "CRITICAL",
      title: "CRITICAL: Armed Conflict & Evacuation Coordination",
      date: "2026-10-21",
      detail:
        "WNI in Sudan must coordinate immediately with KBRI Khartoum (relocated operations via Port Sudan / Cairo).",
      sourceName: "Kemlu RI & UK FCDO (Sudan)",
      sourceUrl: "https://www.gov.uk/foreign-travel-advice/sudan",
      verifiedAt: "2026-10-21T00:00:00.000Z",
    },
    embassy: {
      contactId: 20,
      missionName: "KBRI Khartoum (Embassy of Indonesia in Sudan)",
      address: "Port Sudan Liaison / Diplomatic Corridor (Emergency Operations)",
      hotline: "+249-90-007-3321 / +62-812-9007-0027 (Kemlu SOS)",
      localEmergency: "Sudan Police: 999",
      email: "khartoum.kbri@kemlu.go.id",
      sourceUrl: "https://kemlu.go.id/khartoum",
      verifiedAt: "2026-10-21T00:00:00.000Z",
    },
  },
];

export function findCatalogEntry(
  isoOrSlugOrName: string,
): CatalogDestinationEntry | undefined {
  const norm = isoOrSlugOrName.trim().toLowerCase();
  if (!norm) return undefined;
  return DESTINATION_CATALOG.find(
    (entry) =>
      entry.slug === norm ||
      entry.iso2.toLowerCase() === norm ||
      entry.iso3.toLowerCase() === norm ||
      entry.countryName.toLowerCase() === norm ||
      entry.nameId.toLowerCase() === norm ||
      entry.aliases.includes(norm),
  );
}

export function getCatalogDestinationRows(): DestinationRow[] {
  return DESTINATION_CATALOG.map((c) => ({
    country_id: c.countryId,
    country_name: c.countryName,
    iso_alpha_3_code: c.iso3,
    is_whitelisted: true,
    risk_category: c.riskCategory,
    risk_level: c.riskLevel,
    general_info: c.generalInfo,
  }));
}

export function getCatalogAlertRows(): SafetyAlertRow[] {
  return DESTINATION_CATALOG.map((c) => ({
    alert_id: c.alert.alertId,
    destination_country_id: c.countryId,
    risk_level: c.riskLevel,
    title: c.alert.title,
    detail: c.alert.detail,
    is_active: true,
    date: c.alert.date,
    source_name: c.alert.sourceName,
    source_url: c.alert.sourceUrl,
    published_at: c.alert.date,
    verified_at: c.alert.verifiedAt,
  }));
}

export function getCatalogContactRows(): EmergencyContactRow[] {
  return DESTINATION_CATALOG.map((c) => ({
    contact_id: c.embassy.contactId,
    destination_country_id: c.countryId,
    mission_name: c.embassy.missionName,
    address: c.embassy.address,
    hotline: c.embassy.hotline,
    local_emergency: c.embassy.localEmergency,
    email: c.embassy.email,
    source_url: c.embassy.sourceUrl,
    verified_at: c.embassy.verifiedAt,
  }));
}

export const VISA_DOCUMENT_BY_COUNTRY: Record<string, RequiredDocumentItem> = {
  jpn: {
    id: "jpn-visa-waiver",
    label: "Japan e-Passport Visa Waiver / Visit Japan Web QR",
    category: "Visa & Permit",
    mandatory: true,
    note: "Register WNI IC-passport waiver prior to departure or obtain a short-term visa.",
    sourceUrl: "https://www.id.emb-japan.go.jp/info_visa_waiver.html",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  sgp: {
    id: "sgp-sgac",
    label: "SG Arrival Card (SGAC) Electronic Declaration",
    category: "Visa & Permit",
    mandatory: true,
    note: "Submit online within 3 days prior to arrival; visa-free for WNI up to 30 days.",
    sourceUrl: "https://eservices.ica.gov.sg/sgarrivalcard/",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  mys: {
    id: "mys-mdac",
    label: "Malaysia Digital Arrival Card (MDAC)",
    category: "Visa & Permit",
    mandatory: true,
    note: "Visa-free up to 30 days for WNI tourism; submit MDAC online within 3 days before arrival.",
    sourceUrl: "https://imigresen-online.imi.gov.my/mdac/main",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  aus: {
    id: "aus-visitor-visa",
    label: "Australian Visitor Visa (Subclass 600)",
    category: "Visa & Permit",
    mandatory: true,
    note: "Apply via ImmiAccount with biometric & financial evidence.",
    sourceUrl: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/visitor-600",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  kor: {
    id: "kor-visa",
    label: "South Korea Tourist Visa / Jeju Visa-Free Confirmation",
    category: "Visa & Permit",
    mandatory: true,
    note: "Individual WNI travelers to mainland Korea require a C-3 visa unless holding a valid K-ETA/group exemption.",
    sourceUrl: "https://www.visa.go.kr/",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  twn: {
    id: "twn-visa-tac",
    label: "Taiwan Visitor Visa or Online Travel Authorization Certificate (TAC)",
    category: "Visa & Permit",
    mandatory: true,
    note: "WNI holding valid OECD/Schengen/US/Japan/UK visas may apply for free online TAC; otherwise apply via TETO.",
    sourceUrl: "https://niaspeedy.immigration.gov.tw/nia_southeast/",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  hkg: {
    id: "hkg-visa-free",
    label: "Hong Kong Visa-Free Entry Evidence (Max 30 Days)",
    category: "Visa & Permit",
    mandatory: true,
    note: "WNI enjoy 30-day visa-free visit; carry hotel booking and sufficient funds.",
    sourceUrl: "https://www.immd.gov.hk/eng/services/visas/visit-transit/visit-visa-entry-permit.html",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  vnm: {
    id: "vnm-visa-free",
    label: "Vietnam ASEAN Visa-Free Entry (Max 30 Days)",
    category: "Visa & Permit",
    mandatory: true,
    note: "WNI receive 30 days visa-free; stays exceeding 30 days require an official Vietnam e-Visa.",
    sourceUrl: "https://evisa.gov.vn/",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  tha: {
    id: "tha-tdac",
    label: "Thailand Digital Arrival Card (TDAC) / Proof of Funds",
    category: "Visa & Permit",
    mandatory: true,
    note: "Visa-exempt for WNI tourism; complete TDAC and carry THB 10,000–20,000 equivalent.",
    sourceUrl: "https://tdac.immigration.go.th/",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  sau: {
    id: "sau-umrah-visa",
    label: "Saudi Arabia Visa (Umrah / Hajj / Tourist e-Visa) & Meningitis Vaccine",
    category: "Visa & Permit",
    mandatory: true,
    note: "Ensure official Nusuk/Ministry visa and valid Meningitis ACYW-135 vaccination certificate.",
    sourceUrl: "https://visa.visitsaudi.com/",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  are: {
    id: "are-visa",
    label: "UAE Pre-Arranged Entry Visa & Approved Medication Permit",
    category: "Visa & Permit",
    mandatory: true,
    note: "Obtain UAE tourist/transit visa via airline or ICP before departure.",
    sourceUrl: "https://icp.gov.ae/en/",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  fra: {
    id: "fra-schengen",
    label: "Schengen Short-Stay Visa (Type C)",
    category: "Visa & Permit",
    mandatory: true,
    note: "Requires Schengen-compliant EUR 30,000 medical insurance.",
    sourceUrl: "https://france-visas.gouv.fr/",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  gbr: {
    id: "gbr-uk-visa",
    label: "UK Standard Visitor Visa",
    category: "Visa & Permit",
    mandatory: true,
    note: "WNI passport holders require a UK Standard Visitor Visa applied online before biometrics.",
    sourceUrl: "https://www.gov.uk/standard-visitor",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  deu: {
    id: "deu-schengen",
    label: "Germany Schengen Short-Stay Visa (Type C)",
    category: "Visa & Permit",
    mandatory: true,
    note: "Valid across Germany and Schengen Area; requires EUR 30,000 medical coverage.",
    sourceUrl: "https://jakarta.diplo.de/",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  usa: {
    id: "usa-b1b2",
    label: "United States Nonimmigrant Visa (B1/B2 or F1/J1)",
    category: "Visa & Permit",
    mandatory: true,
    note: "Valid U.S. visa sticker and DS-160/I-20 supporting records required at CBP inspection.",
    sourceUrl: "https://travel.state.gov/content/travel/en/us-visas.html",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  tur: {
    id: "tur-visa-exempt",
    label: "Republic of Türkiye Visa-Free Tourism Entry (Max 30 Days)",
    category: "Visa & Permit",
    mandatory: true,
    note: "WNI ordinary passport holders enjoy 30-day visa-free tourism; carry hotel & return flight proof.",
    sourceUrl: "https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  egy: {
    id: "egy-visa",
    label: "Egypt Tourist Visa (Embassy / Authorized Tour Entry)",
    category: "Visa & Permit",
    mandatory: true,
    note: "Obtain prior visa approval from the Egyptian Embassy in Jakarta.",
    sourceUrl: "https://visa2egypt.gov.eg/",
    verifiedAt: "2026-10-20T00:00:00.000Z",
  },
  syr: {
    id: "syr-consular-clearance",
    label: "Syria Official Diplomatic / Entry Clearance (Travel Advised Against)",
    category: "Visa & Permit",
    mandatory: true,
    note: "Non-essential WNI travel is strictly advised against (L4). Essential diplomatic/humanitarian missions require prior clearance.",
    sourceUrl: "https://kemlu.go.id/damascus",
    verifiedAt: "2026-10-21T00:00:00.000Z",
  },
  yem: {
    id: "yem-consular-clearance",
    label: "Yemen Official Diplomatic / Entry Clearance (Travel Advised Against)",
    category: "Visa & Permit",
    mandatory: true,
    note: "Non-essential WNI travel is strictly advised against (L4). Coordinate all emergency movements with KBRI Muscat.",
    sourceUrl: "https://kemlu.go.id/muscat",
    verifiedAt: "2026-10-21T00:00:00.000Z",
  },
  sdn: {
    id: "sdn-consular-clearance",
    label: "Sudan Official Diplomatic / Entry Clearance (Travel Advised Against)",
    category: "Visa & Permit",
    mandatory: true,
    note: "Non-essential WNI travel is strictly advised against (L4). Coordinate essential consular matters with KBRI Khartoum.",
    sourceUrl: "https://kemlu.go.id/khartoum",
    verifiedAt: "2026-10-21T00:00:00.000Z",
  },
};

/**
 * Returns pre-departure WNI entry document checklist items tailored by
 * effective destination risk level and country-specific entry rules.
 */
export function getRequiredDocumentsForCountry(
  countryIsoOrId: string,
  overrideRiskLevel?: RiskLevel,
): RequiredDocumentItem[] {
  const entry = findCatalogEntry(countryIsoOrId);
  const riskLevel: RiskLevel = overrideRiskLevel ?? entry?.riskLevel ?? 1;
  const slug = entry?.slug ?? countryIsoOrId.toLowerCase();
  const fallbackVerified = entry ? `${entry.lastUpdated}T00:00:00.000Z` : "2026-10-20T00:00:00.000Z";

  const baseDocs: RequiredDocumentItem[] = [
    {
      id: "passport-6m",
      label: "Indonesian Passport (Min. 6 Months Validity)",
      category: "Identity",
      mandatory: true,
      minRiskLevel: 1,
      note: "Ensure at least 2 blank pages remain for entry/exit stamps.",
      sourceUrl: "https://www.imigrasi.go.id/",
      verifiedAt: fallbackVerified,
    },
    {
      id: "return-ticket",
      label: "Confirmed Return / Onward Flight Itinerary",
      category: "Diplomatic & Travel",
      mandatory: true,
      minRiskLevel: 1,
      note: "Required by immigration officers on arrival.",
      sourceUrl: "https://www.iatatravelcentre.com/",
      verifiedAt: fallbackVerified,
    },
    {
      id: "travel-insurance",
      label: "International Travel & Medical Insurance",
      category: "Health & Insurance",
      mandatory: riskLevel >= 2,
      minRiskLevel: 1,
      note:
        riskLevel >= 2
          ? "Recommended minimum USD 50,000 emergency evacuation & medical coverage."
          : "Covers unexpected hospitalization or flight disruption.",
      sourceUrl: "https://peduliwni.kemlu.go.id/",
      verifiedAt: fallbackVerified,
    },
  ];

  if (VISA_DOCUMENT_BY_COUNTRY[slug]) {
    baseDocs.push(VISA_DOCUMENT_BY_COUNTRY[slug]);
  } else {
    baseDocs.push({
      id: `${slug}-consular-clearance`,
      label:
        riskLevel >= 4
          ? "Official Diplomatic / Entry Clearance (Travel Advised Against)"
          : "Destination Entry Visa / Electronic Arrival Check",
      category: "Visa & Permit",
      mandatory: true,
      minRiskLevel: 1,
      note:
        riskLevel >= 4
          ? "Non-essential WNI travel is strongly advised against for L4 destinations."
          : "Confirm current WNI visa/e-Visa rules with the accredited embassy or IATA Travel Centre.",
      sourceUrl: "https://www.iatatravelcentre.com/",
      verifiedAt: fallbackVerified,
    });
  }

  if (riskLevel >= 3) {
    baseDocs.push({
      id: `${slug}-lapor-diri`,
      label: "Mandatory Peduli WNI / KBRI Lapor Diri Registration",
      category: "Diplomatic & Travel",
      mandatory: true,
      minRiskLevel: 3,
      note:
        riskLevel === 4
          ? "CRITICAL PROTOCOL: Register immediately with the accredited KBRI for emergency evacuation tracking."
          : "Register arrival and local address via peduliwni.kemlu.go.id.",
      sourceUrl: "https://peduliwni.kemlu.go.id/",
      verifiedAt: fallbackVerified,
    });
  }

  return baseDocs;
}
