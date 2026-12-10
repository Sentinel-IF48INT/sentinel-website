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
  che: {
    summary:
      "Terapkan kewaspadaan normal. Swiss menawarkan stabilitas tinggi; patuhi protokol keselamatan pegunungan saat mengunjungi kawasan Alpen.",
    alerts: {
      "che-1": {
        title: "Keselamatan Pegunungan & Cuaca Musiman",
        detail:
          "Periksa prakiraan salju longsor sebelum melakukan pendakian atau perjalanan kereta gantung di dataran tinggi.",
      },
    },
  },
  sgp: {
    summary:
      "Terapkan kewaspadaan normal. Singapura sangat aman bagi WNI; patuhi aturan hukum lokal yang ketat terkait kebersihan, vaping, dan bea cukai.",
    alerts: {
      "sgp-1": {
        title: "Kepatuhan Bea Cukai & Larangan Vaping Ketat",
        detail:
          "Rokok elektrik dilarang keras di Singapura dan dapat dikenakan denda di titik masuk imigrasi.",
      },
    },
  },
  aus: {
    summary:
      "Terapkan kewaspadaan normal. Kawasan perkotaan aman; patuhi aturan biosekuriti serta peringatan cuaca ekstrem atau kebakaran hutan musiman.",
    alerts: {
      "aus-1": {
        title: "Deklarasi Biosekuriti Kedatangan Bandara",
        detail:
          "Wajib deklarasikan seluruh produk makanan, tanaman, dan bahan kayu pada Kartu Penumpang Masuk.",
      },
    },
  },
  nzl: {
    summary:
      "Terapkan kewaspadaan normal. Selandia Baru ramah bagi pelancong WNI; perhatikan prakiraan cuaca pegunungan dan kesiapsiagaan gempa.",
    alerts: {
      "nzl-1": {
        title: "Keselamatan Aktivitas Alam & Biosekuriti",
        detail:
          "Ikuti panduan Departemen Konservasi untuk jalur pendakian dan deklarasikan perlengkapan luar ruangan di bandara.",
      },
    },
  },
  fra: {
    summary:
      "Tingkatkan kehati-hatian ekstra di pusat kota akibat status siaga keamanan nasional dan risiko pencopetan di kawasan wisata padat.",
    alerts: {
      "fra-1": {
        title: "Status Siaga Keamanan Vigipirate",
        detail:
          "Tingkat keamanan tinggi di pusat transportasi dan lokasi wisata; selalu bawa identitas resmi Anda.",
      },
    },
  },
  tha: {
    summary:
      "Tingkatkan kehati-hatian ekstra di area wisata padat dan hindari perjalanan ke provinsi paling selatan karena ketegangan keamanan setempat.",
    alerts: {
      "tha-1": {
        title: "Peringatan Keamanan Provinsi Selatan",
        detail:
          "Hindari perjalanan tidak mendesak ke Yala, Pattani, dan Narathiwat; wilayah Bangkok dan Phuket tetap terbuka.",
      },
    },
  },
  tur: {
    summary:
      "Tingkatkan kehati-hatian ekstra akibat risiko seismik dan potensi gangguan keamanan di dekat perbatasan tenggara.",
    alerts: {
      "tur-1": {
        title: "Zona Pembatasan Perbatasan Tenggara",
        detail:
          "Hindari perjalanan dalam radius 10 km dari perbatasan Suriah dan pantau pembaruan keamanan lokal di kota besar.",
      },
    },
  },
  bra: {
    summary:
      "Tingkatkan kehati-hatian ekstra terhadap kejahatan jalanan oportunistik di kota besar; hindari memamerkan barang berharga di ruang publik.",
    alerts: {
      "bra-1": {
        title: "Peringatan Keamanan Perkotaan",
        detail:
          "Gunakan layanan transportasi resmi pada malam hari dan hindari area terpencil.",
      },
    },
  },
  egy: {
    summary:
      "Tingkatkan kehati-hatian ekstra di luar koridor wisata utama; hindari wilayah Sinai Utara dan perbatasan barat.",
    alerts: {
      "egy-1": {
        title: "Pembatasan Perjalanan Semenanjung Sinai",
        detail:
          "Batasi kunjungan pada destinasi wisata berpendampingan resmi dan bawa salinan paspor setiap saat.",
      },
    },
  },
  mli: {
    summary:
      "Jangan bepergian. Konflik bersenjata, ancaman terorisme, dan penculikan terjadi secara meluas di Mali dengan dukungan konsuler terbatas.",
    alerts: {
      "mli-1": {
        title: "Risiko Kritis Konflik & Penculikan",
        detail:
          "Kementerian Luar Negeri RI mengimbau WNI menunda seluruh perjalanan; segera hubungi KBRI Dakar jika berada di wilayah ini.",
      },
    },
  },
  hti: {
    summary:
      "Jangan bepergian. Kekerasan geng bersenjata, gangguan infrastruktur, dan risiko penculikan sangat tinggi di Port-au-Prince serta sekitarnya.",
    alerts: {
      "hti-1": {
        title: "Krisis Keamanan & Gangguan Layanan Publik",
        detail:
          "Operasional bandara dan fasilitas medis sangat terbatas; WNI disarankan tidak berkunjung.",
      },
    },
  },
  syr: {
    summary:
      "Jangan bepergian. Konflik bersenjata aktif dan situasi keamanan yang tidak menentu di seluruh wilayah Suriah; evakuasi darurat sangat terbatas.",
    alerts: {
      "syr-1": {
        title: "Peringatan Evakuasi & Konflik Aktif",
        detail:
          "KBRI Damaskus beroperasi dengan akses lapangan terbatas; WNI wajib melaporkan keberadaan kepada perwakilan RI.",
      },
    },
  },
  yem: {
    summary:
      "Jangan bepergian. Konflik bersenjata berkepanjangan, ancaman ranjau darat, dan krisis kemanusiaan berat terjadi di seluruh Yaman.",
    alerts: {
      "yem-1": {
        title: "Darurat Keamanan & Akses Konsuler Terbatas",
        detail:
          "Tidak ada penerbangan komersial reguler yang aman; hindari seluruh perjalanan ke Yaman.",
      },
    },
  },
  som: {
    summary:
      "Jangan bepergian. Ancaman terorisme tinggi, serangan bersenjata, dan risiko penculikan aktif di seluruh wilayah Somalia.",
    alerts: {
      "som-1": {
        title: "Ancaman Terorisme & Keamanan Kritis",
        detail:
          "Layanan konsuler darurat sangat terbatas; WNI diimbau keras untuk tidak melakukan perjalanan ke Somalia.",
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
  "tha-tdac": {
    label: "Kartu Kedatangan Digital Thailand / Bukti Dana",
    note: "Bebas visa wisata untuk WNI; siapkan dana setara THB 10.000–20.000.",
  },
  "aus-visitor-visa": {
    label: "Visa Kunjungan Australia (Subclass 600)",
    note: "Ajukan melalui ImmiAccount dengan data biometrik dan bukti keuangan.",
  },
  "fra-schengen": {
    label: "Visa Kunjungan Singkat Schengen (Tipe C)",
    note: "Memerlukan asuransi medis Schengen minimal EUR 30.000.",
  },
  "che-schengen": {
    label: "Visa Kunjungan Singkat Schengen (Tipe C)",
    note: "Berlaku di seluruh Swiss dan Kawasan Schengen.",
  },
  "nzl-visitor-visa": {
    label: "Visa Kunjungan Selandia Baru",
    note: "Ajukan secara daring melalui Immigration New Zealand sebelum keberangkatan.",
  },
  "tur-evisa": {
    label: "Visa / e-Visa Republik Turki",
    note: "Verifikasi kelayakan e-Visa WNI dan masa berlaku paspor sebelum berangkat.",
  },
  "bra-visa-exempt": {
    label: "Bebas Visa Wisata Brasil (Maks. 30 Hari)",
    note: "Bawa konfirmasi pemesanan hotel dan bukti kemampuan finansial.",
  },
  "egy-visa": {
    label: "Visa Turis Mesir (Kedutaan / e-Visa)",
    note: "Ajukan persetujuan terlebih dahulu dari Kedutaan Besar Mesir di Jakarta bila diperlukan.",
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

  if (doc.id.endsWith("-consular-clearance")) {
    return {
      ...doc,
      label: "Izin Diplomatik / Izin Masuk Resmi",
      note: "Perjalanan tidak mendesak WNI sangat tidak disarankan untuk destinasi tingkat L4.",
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
    .replace(/Embassy of Indonesia/gi, "Kedutaan Besar RI");

  const hotline = embassy.hotline.replace(/\[DEMO - DO NOT DIAL\]/gi, "[DEMO - JANGAN DIHUBUNGI]");

  const localEmergency = embassy.localEmergency
    .replace(/\bPolice:/gi, "Polisi:")
    .replace(/\bAmbulance:/gi, "Ambulans:")
    .replace(/\bFire:/gi, "Pemadam:")
    .replace(/\bEmergency:/gi, "Darurat:");

  return {
    ...embassy,
    missionName,
    hotline,
    localEmergency,
  };
}
