import type { RequiredDocumentItem } from "@/lib/destination-catalog";

export interface DestinationIdTranslation {
  summary: string;
  alerts: Record<string, { title: string; detail: string }>;
}

export const DESTINATION_TRANSLATIONS_ID: Record<string, DestinationIdTranslation> = {
  jpn: {
    summary:
      "Terapkan kewaspadaan normal. Jepang memiliki tingkat kejahatan kekerasan yang sangat rendah dan keandalan transportasi umum yang tinggi bagi pelancong WNI.",
    alerts: {
      "jpn-1": {
        title: "Protokol Kesiapsiagaan Gempa & Tsunami",
        detail:
          "Pantau peringatan Badan Meteorologi Jepang (JMA) serta rambu evakuasi di distrik setempat.",
      },
    },
  },
  sgp: {
    summary:
      "Terapkan kewaspadaan normal. Singapura sangat aman bagi WNI; patuhi aturan hukum lokal yang ketat terkait kebersihan, vaping, dan bea cukai.",
    alerts: {
      "sgp-2": {
        title: "Kepatuhan Bea Cukai & Larangan Vaping Ketat",
        detail:
          "Rokok elektrik dilarang keras di Singapura dan dapat dikenakan denda di titik masuk imigrasi.",
      },
    },
  },
  mys: {
    summary:
      "Terapkan kewaspadaan normal. Koridor perkotaan utama stabil; jaga dokumen perjalanan dan terapkan kehati-hatian maritim di perairan Sabah timur.",
    alerts: {
      "mys-3": {
        title: "Deklarasi Kedatangan MDAC & Zona Maritim Sabah Timur",
        detail:
          "Isi Malaysia Digital Arrival Card (MDAC) maksimal 3 hari sebelum kedatangan dan waspada di perairan pesisir Sabah timur.",
      },
    },
  },
  aus: {
    summary:
      "Terapkan kewaspadaan normal. Kawasan perkotaan aman; patuhi aturan biosekuriti ketat serta peringatan cuaca ekstrem atau kebakaran hutan musiman.",
    alerts: {
      "aus-4": {
        title: "Deklarasi Biosekuriti & Keselamatan Pantai",
        detail:
          "Wajib deklarasikan seluruh produk makanan dan tanaman di perbatasan serta berenang hanya di area berpenjaga.",
      },
    },
  },
  kor: {
    summary:
      "Terapkan kewaspadaan normal. Korea Selatan memiliki tingkat kejahatan rendah; pantau peringatan pertahanan sipil dan jauhi zona terbatas DMZ.",
    alerts: {
      "kor-5": {
        title: "Protokol Visa / K-ETA & Perbatasan Antar-Korea",
        detail:
          "Pastikan status visa atau K-ETA sebelum keberangkatan dan hindari area perbatasan DMZ tanpa izin resmi.",
      },
    },
  },
  twn: {
    summary:
      "Terapkan kewaspadaan normal. Taiwan memiliki tingkat kriminalitas rendah dan layanan darurat yang baik; pantau peringatan topan dan gempa bumi.",
    alerts: {
      "twn-6": {
        title: "Kesiapsiagaan Topan & Gempa Bumi (CWA)",
        detail:
          "Ikuti peringatan topan dari Central Weather Administration (CWA) dan daftarkan diri melalui KDEI Taipei.",
      },
    },
  },
  hkg: {
    summary:
      "Terapkan kewaspadaan normal. Transportasi umum sangat andal dan kriminalitas jalanan rendah; patuhi hukum setempat dan sinyal topan musiman.",
    alerts: {
      "hkg-7": {
        title: "Bebas Visa Kunjungan & Kepatuhan Sinyal Topan",
        detail:
          "Pantau sinyal Topan 8+ dari Hong Kong Observatory (HKO) dan selalu bawa identitas paspor Anda.",
      },
    },
  },
  vnm: {
    summary:
      "Terapkan kewaspadaan normal. Vietnam ramah bagi pelancong ASEAN; waspadai lalu lintas sepeda motor dan pencurian kecil di pasar ramai.",
    alerts: {
      "vnm-8": {
        title: "Bebas Visa ASEAN & Keselamatan Lalu Lintas",
        detail:
          "WNI memperoleh bebas visa 30 hari; gunakan taksi/aplikasi resmi dan pantau peringatan topan di provinsi tengah/utara.",
      },
    },
  },
  tha: {
    summary:
      "Tingkatkan kehati-hatian ekstra di area wisata padat dan hindari perjalanan ke provinsi paling selatan karena ketegangan keamanan setempat.",
    alerts: {
      "tha-9": {
        title: "Peringatan Keamanan Provinsi Selatan",
        detail:
          "Hindari perjalanan tidak mendesak ke Yala, Pattani, Narathiwat, dan Songkhla bagian selatan.",
      },
    },
  },
  sau: {
    summary:
      "Tingkatkan kehati-hatian ekstra akibat dinamika keamanan regional di dekat perbatasan Yaman serta kepatuhan ketat visa Umrah/Haji.",
    alerts: {
      "sau-10": {
        title: "Kepatuhan Visa Umrah/Haji & Kewaspadaan Perbatasan Selatan",
        detail:
          "Pastikan visa resmi via Nusuk, hindari zona perbatasan selatan yang dibatasi, dan patuhi protokol cuaca panas ekstrem.",
      },
    },
  },
  are: {
    summary:
      "Terapkan kewaspadaan normal. Hub transit utama (Dubai, Abu Dhabi) sangat aman; patuhi regulasi ketat terkait obat-obatan dan hukum siber.",
    alerts: {
      "are-11": {
        title: "Izin Obat Terkendali & Pembaruan Wilayah Udara",
        detail:
          "Ajukan persetujuan Kementerian Kesehatan UEA untuk obat resep tertentu dan pantau jadwal penerbangan regional.",
      },
    },
  },
  fra: {
    summary:
      "Tingkatkan kehati-hatian ekstra di pusat kota akibat status siaga keamanan Vigipirate dan risiko pencopetan di kawasan wisata padat.",
    alerts: {
      "fra-12": {
        title: "Status Siaga Keamanan Vigipirate",
        detail:
          "Tingkat keamanan tinggi di pusat transportasi dan lokasi wisata; selalu bawa identitas resmi Anda.",
      },
    },
  },
  gbr: {
    summary:
      "Tingkatkan kehati-hatian ekstra terkait status kewaspadaan nasional dan pencurian ponsel oportunistik di pusat kota London.",
    alerts: {
      "gbr-13": {
        title: "Ketentuan Visa / ETA Inggris & Keamanan Jalanan",
        detail:
          "Verifikasi syarat Visa atau ETA Inggris sebelum berangkat dan amankan ponsel di area transit padat.",
      },
    },
  },
  deu: {
    summary:
      "Terapkan kewaspadaan normal. Infrastruktur publik Jerman sangat andal; tetap waspada di stasiun kereta utama dan acara publik besar.",
    alerts: {
      "deu-14": {
        title: "Pemeriksaan Perbatasan Schengen & Keamanan Transit",
        detail:
          "Selalu bawa paspor serta visa/izin tinggal Schengen saat melintasi perbatasan darat dan stasiun utama.",
      },
    },
  },
  usa: {
    summary:
      "Terapkan kewaspadaan normal. Perhatikan panduan keselamatan perkotaan setempat, peringatan cuaca ekstrem, serta pemeriksaan ketat CBP di bandara masuk.",
    alerts: {
      "usa-15": {
        title: "Kepatuhan Imigrasi CBP & Peringatan Cuaca Ekstrem",
        detail:
          "Bawa bukti cetak akomodasi, tiket pulang, dan dokumen pendukung visa B1/B2/F1 saat pemeriksaan CBP.",
      },
    },
  },
  tur: {
    summary:
      "Pertimbangkan ulang perjalanan ke zona perbatasan tenggara dan tingkatkan kehati-hatian secara nasional terkait operasi keamanan serta risiko seismik.",
    alerts: {
      "tur-16": {
        title: "Zona Pembatasan Perbatasan Tenggara (10 km)",
        detail:
          "Hindari perjalanan di sekitar wilayah perbatasan Hatay, Kilis, Gaziantep, Sanliurfa, dan Mardin.",
      },
    },
  },
  egy: {
    summary:
      "Pertimbangkan ulang perjalanan ke koridor perbatasan Sinai Utara dan Gurun Barat; patuhi zona larangan militer setempat.",
    alerts: {
      "egy-17": {
        title: "Zona Terlarang Sinai Utara & Gurun Barat",
        detail:
          "Perjalanan sipil ke Sinai Utara dan koridor perbatasan Libya dilarang keras.",
      },
    },
  },
  syr: {
    summary:
      "Jangan bepergian. Konflik bersenjata aktif, serangan udara, dan kerusakan infrastruktur berat terjadi di seluruh wilayah Suriah.",
    alerts: {
      "syr-18": {
        title: "KRITIS: Konflik Bersenjata Aktif & Wajib Lapor Diri",
        detail:
          "Seluruh WNI yang masih berada di Suriah wajib menjalin kontak harian dengan Satgas Perlindungan KBRI Damaskus.",
      },
    },
  },
  yem: {
    summary:
      "Jangan bepergian. Konflik militer aktif, serangan maritim/udara Laut Merah, ranjau darat, dan krisis kemanusiaan berat terjadi di Yaman.",
    alerts: {
      "yem-19": {
        title: "KRITIS: Bahaya Serangan Udara & Koridor Evakuasi",
        detail:
          "Koordinasikan izin evakuasi jalur darat melalui KBRI Muscat (Oman).",
      },
    },
  },
  sdn: {
    summary:
      "Jangan bepergian. Konflik bersenjata di Khartoum dan Darfur, gangguan wilayah udara, dan akses konsuler sangat terbatas.",
    alerts: {
      "sdn-20": {
        title: "KRITIS: Konflik Bersenjata & Koordinasi Evakuasi",
        detail:
          "WNI di Sudan wajib segera berkoordinasi dengan KBRI Khartoum (operasi darurat melalui Port Sudan / Kairo).",
      },
    },
  },
};

const DOCUMENT_TRANSLATIONS_ID: Record<string, { label: string; note: string }> = {
  "passport-6m": {
    label: "Paspor RI (Masa Berlaku Min. 6 Bulan)",
    note: "Pastikan tersedia minimal 2 halaman kosong untuk cap imigrasi masuk/keluar.",
  },
  "return-ticket": {
    label: "Tiket Penerbangan Pulang / Lanjutan Terkonfirmasi",
    note: "Wajib ditunjukkan kepada petugas imigrasi saat kedatangan.",
  },
  "jpn-visa-waiver": {
    label: "Bebas Visa e-Paspor Jepang / QR Visit Japan Web",
    note: "Daftarkan bebas visa e-Paspor WNI sebelum keberangkatan atau ajukan visa kunjungan singkat.",
  },
  "sgp-sgac": {
    label: "Kartu Kedatangan Elektronik SGAC (Singapura)",
    note: "Isi secara daring maksimal 3 hari sebelum kedatangan; bebas visa WNI hingga 30 hari.",
  },
  "mys-mdac": {
    label: "Kartu Kedatangan Digital Malaysia (MDAC)",
    note: "Bebas visa wisata WNI hingga 30 hari; isi MDAC secara daring maksimal 3 hari sebelum tiba.",
  },
  "aus-visitor-visa": {
    label: "Visa Kunjungan Australia (Subclass 600)",
    note: "Ajukan melalui ImmiAccount dengan data biometrik dan bukti keuangan.",
  },
  "kor-visa": {
    label: "Visa Turis Korea Selatan / Konfirmasi Bebas Visa Jeju",
    note: "Pelancong WNI individu ke daratan utama Korea memerlukan visa C-3 kecuali memiliki K-ETA/pengecualian resmi.",
  },
  "twn-visa-tac": {
    label: "Visa Kunjungan Taiwan / Sertifikat Otorisasi Perjalanan (TAC)",
    note: "Pemegang visa OECD/Schengen/AS/Jepang/Inggris aktif dapat mengajukan TAC daring gratis; lainnya ajukan melalui TETO.",
  },
  "hkg-visa-free": {
    label: "Bukti Masuk Bebas Visa Hong Kong (Maks. 30 Hari)",
    note: "WNI mendapat bebas visa kunjungan 30 hari; siapkan konfirmasi hotel dan bukti dana.",
  },
  "vnm-visa-free": {
    label: "Bebas Visa ASEAN Vietnam (Maks. 30 Hari)",
    note: "WNI memperoleh bebas visa 30 hari; kunjungan lebih dari 30 hari wajib menggunakan e-Visa Vietnam resmi.",
  },
  "tha-tdac": {
    label: "Kartu Kedatangan Digital Thailand (TDAC) / Bukti Dana",
    note: "Bebas visa wisata untuk WNI; lengkapi TDAC dan siapkan dana setara THB 10.000–20.000.",
  },
  "sau-umrah-visa": {
    label: "Visa Arab Saudi (Umrah / Haji / Turis) & Vaksin Meningitis",
    note: "Pastikan visa resmi Nusuk/Kementerian serta sertifikat vaksinasi Meningitis ACYW-135 yang masih berlaku.",
  },
  "are-visa": {
    label: "Visa Masuk UEA & Izin Obat Resep Terkendali",
    note: "Ajukan visa turis/transit UEA melalui maskapai atau ICP sebelum keberangkatan.",
  },
  "fra-schengen": {
    label: "Visa Kunjungan Singkat Schengen (Tipe C)",
    note: "Memerlukan asuransi medis Schengen minimal EUR 30.000.",
  },
  "gbr-uk-visa": {
    label: "Visa Kunjungan Standar Inggris (UK Standard Visitor Visa)",
    note: "Pemegang paspor RI wajib mengajukan UK Standard Visitor Visa secara daring sebelum biometrik.",
  },
  "deu-schengen": {
    label: "Visa Kunjungan Singkat Schengen Jerman (Tipe C)",
    note: "Berlaku di Jerman dan Kawasan Schengen; wajib asuransi medis minimal EUR 30.000.",
  },
  "usa-b1b2": {
    label: "Visa Non-Imigran Amerika Serikat (B1/B2 atau F1/J1)",
    note: "Paspor dengan stiker visa AS aktif dan dokumen pendukung DS-160/I-20 wajib siap saat pemeriksaan CBP.",
  },
  "tur-visa-exempt": {
    label: "Bebas Visa Wisata Republik Türkiye (Maks. 30 Hari)",
    note: "Pemegang paspor biasa RI mendapat bebas visa wisata 30 hari; bawa bukti reservasi hotel dan tiket pulang.",
  },
  "egy-visa": {
    label: "Visa Turis Mesir (Kedutaan / Rombongan Resmi)",
    note: "Ajukan persetujuan visa terlebih dahulu dari Kedutaan Besar Mesir di Jakarta.",
  },
  "syr-consular-clearance": {
    label: "Izin Diplomatik / Izin Masuk Suriah (Bepergian Tidak Disarankan)",
    note: "Perjalanan tidak mendesak WNI sangat dilarang (L4). Misi esensial memerlukan izin diplomatik resmi.",
  },
  "yem-consular-clearance": {
    label: "Izin Diplomatik / Izin Masuk Yaman (Bepergian Tidak Disarankan)",
    note: "Perjalanan tidak mendesak WNI sangat dilarang (L4). Koordinasikan seluruh pergerakan darurat dengan KBRI Muscat.",
  },
  "sdn-consular-clearance": {
    label: "Izin Diplomatik / Izin Masuk Sudan (Bepergian Tidak Disarankan)",
    note: "Perjalanan tidak mendesak WNI sangat dilarang (L4). Koordinasikan urusan konsuler darurat dengan KBRI Khartoum.",
  },
};

export function localizeDocumentItemId(
  doc: RequiredDocumentItem,
  riskLevel: 1 | 2 | 3 | 4,
): RequiredDocumentItem {
  if (doc.id === "travel-insurance") {
    return {
      ...doc,
      label: "Asuransi Perjalanan & Medis Internasional",
      note:
        riskLevel >= 2
          ? "Disarankan perlindungan medis & evakuasi darurat minimal USD 50.000."
          : "Menanggung biaya rawat inap mendadak atau gangguan penerbangan.",
    };
  }

  if (doc.id.endsWith("-consular-clearance") && !DOCUMENT_TRANSLATIONS_ID[doc.id]) {
    return {
      ...doc,
      label:
        riskLevel >= 4
          ? "Izin Diplomatik / Izin Masuk Resmi"
          : "Verifikasi Visa / Kartu Kedatangan Negara Tujuan",
      note:
        riskLevel >= 4
          ? "Perjalanan tidak mendesak WNI sangat tidak disarankan untuk destinasi tingkat L4."
          : "Pastikan aturan visa/e-Visa WNI terkini melalui kedutaan terakreditasi atau IATA Travel Centre.",
    };
  }

  if (doc.id.endsWith("-lapor-diri")) {
    return {
      ...doc,
      label: "Wajib Lapor Diri Peduli WNI / KBRI",
      note:
        riskLevel === 4
          ? "PROTOKOL KRITIS: Segera lapor diri ke KBRI terakreditasi untuk pemantauan evakuasi darurat."
          : "Daftarkan kedatangan dan alamat lokal melalui peduliwni.kemlu.go.id.",
    };
  }

  const exact = DOCUMENT_TRANSLATIONS_ID[doc.id];
  if (exact) {
    return {
      ...doc,
      label: exact.label,
      note: exact.note,
    };
  }

  return doc;
}

export function localizeEmbassyId<
  T extends {
    missionName: string;
    address: string;
    hotline: string;
    localEmergency: string;
    email: string;
  },
>(embassy: T, countryNameId: string): T {
  const missionName = embassy.missionName
    .replace(/\(Embassy of Indonesia in [^)]+\)/i, `(Kedutaan Besar RI di ${countryNameId})`)
    .replace(/Embassy of Indonesia/gi, "Kedutaan Besar RI")
    .replace(/Consulate General of Indonesia/gi, "Konsulat Jenderal RI");

  const hotline = embassy.hotline.replace(/\[DEMO - DO NOT DIAL\]/gi, "[DEMO - JANGAN DIHUBUNGI]");

  const localEmergency = embassy.localEmergency
    .replace(/\bPolice:/gi, "Polisi:")
    .replace(/\bAmbulance\/Fire:/gi, "Ambulans/Pemadam:")
    .replace(/\bFire\/Medical:/gi, "Pemadam/Medis:")
    .replace(/\bAmbulance:/gi, "Ambulans:")
    .replace(/\bFire:/gi, "Pemadam:")
    .replace(/\bUnified Emergency:/gi, "Darurat Terpadu:")
    .replace(/\bEmergency:/gi, "Darurat:");

  return {
    ...embassy,
    missionName,
    hotline,
    localEmergency,
  };
}
