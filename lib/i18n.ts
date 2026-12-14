export type Locale = "en" | "id";

export interface TranslationDict {
  brandSubtitle: string;
  loadingRadar: string;
  loadingSentinel: string;
  auth: {
    logIn: string;
    register: string;
    signOut: string;
    signedInAs: string;
    signInTitle: string;
    registerTitle: string;
    forgotTitle: string;
    signInSubtitle: string;
    registerSubtitle: string;
    forgotSubtitle: string;
    tabSignIn: string;
    tabRegister: string;
    emailLabel: string;
    passwordLabel: string;
    fullNameLabel: string;
    confirmPasswordLabel: string;
    forgotPasswordLink: string;
    backToSignIn: string;
    submitSignIn: string;
    submitRegister: string;
    submitForgot: string;
    submitting: string;
    orContinueWith: string;
    noAccountPrompt: string;
    hasAccountPrompt: string;
    resetSentMessage: string;
  };
  onboarding: {
    searchPlaceholder: string;
    begin: string;
    skipToMap: string;
    globalFeed: string;
    safetyLevels: string;
    riskGuideAria: string;
    riskGuideTitle: string;
    riskL1: string;
    riskL2: string;
    riskL3: string;
    riskL4: string;
    bulletinsAndChecklist: string;
    kbriAndEmergency: string;
  };
  risk: {
    l1Badge: string;
    l1Sub: string;
    l2Badge: string;
    l2Sub: string;
    l3Badge: string;
    l3Sub: string;
    l4Badge: string;
    l4Sub: string;
    guideTitle: string;
    guideL1: string;
    guideL2: string;
    guideL3: string;
    guideL4: string;
  };
  platform: {
    searchSectionTitle: string;
    searchIndexHint: string;
    searchPlaceholder: string;
    searchButton: string;
    searchingButton: string;
    resetView: string;
    filterAll: string;
    filterLow: string;
    filterElevated: string;
    filterCritical: string;
    mapTitle: string;
    mapSubtitle: string;
    advisoriesTitle: string;
    advisoriesEmpty: string;
    sourceLabel: string;
    lastUpdated: string;
    embassyTitle: string;
    embassyAddress: string;
    embassyHotline: string;
    embassyLocalEmergency: string;
    embassyEmail: string;
    watchlistTitle: string;
    watchlistEmpty: string;
    watchlistSignInHint: string;
    saveToWatchlist: string;
    savedInWatchlist: string;
    addNote: string;
    editNote: string;
    saveNote: string;
    cancel: string;
    notePlaceholder: string;
    checklistTitle: string;
    navSearch: string;
    navMap: string;
    navAlerts: string;
    navChecklist: string;
    adminConsole: string;
    syncLiveApi: string;
    syncing: string;
    lastSynced: string;
  };
  checklist: {
    title: string;
    subtitle: string;
    completedOf: string;
    printChecklist: string;
    addCustomPlaceholder: string;
    addButton: string;
    emptyState: string;
    mandatoryBadge: string;
    recommendedBadge: string;
  };
  disclaimer: {
    onboardingNote: string;
    kbriWarning: string;
    demoContactWarning: string;
    sourcesNote: string;
    footerTitle: string;
    footerSummary: string;
    readFull: string;
    modalTitle: string;
    modalSubtitle: string;
    close: string;
    sections: {
      heading: string;
      body: string;
    }[];
  };
}

export const TRANSLATIONS: Record<Locale, TranslationDict> = {
  en: {
    brandSubtitle: "Geopolitical Travel Safety for Indonesian Passport Holders",
    loadingRadar: "Initializing Radar",
    loadingSentinel: "Loading SENTINEL",
    auth: {
      logIn: "Log In",
      register: "Register",
      signOut: "Sign Out",
      signedInAs: "Signed in as",
      signInTitle: "Sign In to SENTINEL",
      registerTitle: "Create WNI Traveler Account",
      forgotTitle: "Reset Password",
      signInSubtitle: "Access your saved watchlist and travel notes.",
      registerSubtitle: "Save destinations and track safety updates.",
      forgotSubtitle: "Enter your registered email to receive a reset link.",
      tabSignIn: "Sign In",
      tabRegister: "Register",
      emailLabel: "Email Address",
      passwordLabel: "Password",
      fullNameLabel: "Full Name",
      confirmPasswordLabel: "Confirm Password",
      forgotPasswordLink: "Forgot password?",
      backToSignIn: "Back to Sign In",
      submitSignIn: "Sign In",
      submitRegister: "Create Account",
      submitForgot: "Send Reset Link",
      submitting: "Please wait...",
      orContinueWith: "or",
      noAccountPrompt: "Don't have an account?",
      hasAccountPrompt: "Already have an account?",
      resetSentMessage: "If that email is registered, a reset link has been sent.",
    },
    onboarding: {
      searchPlaceholder: "Quick search country safety (e.g., Somalia)",
      begin: "Begin",
      skipToMap: "Skip to Map",
      globalFeed: "Global Feed",
      safetyLevels: "Safety levels (L1–L4)",
      riskGuideAria: "View risk level guide",
      riskGuideTitle: "Risk Level Guide",
      riskL1: "Low Risk — normal precautions",
      riskL2: "Caution — extra caution",
      riskL3: "High Caution — reconsider trip",
      riskL4: "Critical — do not travel",
      bulletinsAndChecklist: "Safety bulletins & entry checklist",
      kbriAndEmergency: "Nearest KBRI & emergency contacts",
    },
    risk: {
      l1Badge: "LEVEL 1 • LOW RISK",
      l1Sub: "NORMAL PRECAUTIONS",
      l2Badge: "LEVEL 2 • CAUTION",
      l2Sub: "EXERCISE EXTRA CAUTION",
      l3Badge: "LEVEL 3 • HIGH CAUTION",
      l3Sub: "RECONSIDER NON-ESSENTIAL TRAVEL",
      l4Badge: "LEVEL 4 • CRITICAL RISK",
      l4Sub: "DO NOT TRAVEL — HIGH RISK",
      guideTitle: "Risk Level Guide",
      guideL1: "Low Risk — normal precautions",
      guideL2: "Caution — extra caution",
      guideL3: "High Caution — reconsider trip",
      guideL4: "Critical — do not travel",
    },
    platform: {
      searchSectionTitle: "Destination Safety Search",
      searchIndexHint: "Global index · 20 WNI-verified priority + all countries",
      searchPlaceholder: "Search any country (e.g., Japan, Malaysia, Saudi Arabia, Syria...)",
      searchButton: "Search",
      searchingButton: "Searching...",
      resetView: "Reset Map",
      filterAll: "All",
      filterLow: "L1 Low",
      filterElevated: "L2–L3 Elevated",
      filterCritical: "L4 Critical",
      mapTitle: "Global Threat & Safety Map",
      mapSubtitle: "Click any pin to inspect advisories and KBRI contacts",
      advisoriesTitle: "Active Safety Bulletins",
      advisoriesEmpty: "No active threat bulletins reported for this destination.",
      sourceLabel: "Source",
      lastUpdated: "Updated",
      embassyTitle: "Nearest Indonesian Mission (KBRI)",
      embassyAddress: "Address",
      embassyHotline: "24/7 WNI Hotline",
      embassyLocalEmergency: "Local Emergency",
      embassyEmail: "Consular Email",
      watchlistTitle: "Saved Watchlist",
      watchlistEmpty: "No destinations saved yet.",
      watchlistSignInHint: "Sign in as a WNI traveler to save destinations and trip notes.",
      saveToWatchlist: "Save to Watchlist",
      savedInWatchlist: "Saved",
      addNote: "Add trip note",
      editNote: "Edit note",
      saveNote: "Save",
      cancel: "Cancel",
      notePlaceholder: "e.g., Flight dates, hotel area, KBRI contact...",
      checklistTitle: "Travel Entry Checklist",
      navSearch: "Search",
      navMap: "Map",
      navAlerts: "Alerts",
      navChecklist: "Checklist",
      adminConsole: "Administrator Console",
      syncLiveApi: "Sync Live API",
      syncing: "Syncing…",
      lastSynced: "Last synced",
    },
    checklist: {
      title: "Pre-Departure & Entry Checklist",
      subtitle: "Essential documents & safety steps for WNI travelers",
      completedOf: "completed",
      printChecklist: "Print Checklist",
      addCustomPlaceholder: "Add custom reminder (e.g., Travel insurance PDF)...",
      addButton: "Add",
      emptyState: "No checklist items yet.",
      mandatoryBadge: "Mandatory",
      recommendedBadge: "Recommended",
    },
    disclaimer: {
      onboardingNote:
        "Independent situational awareness tool — not an official Kemlu RI advisory.",
      kbriWarning:
        "Always confirm emergency numbers and directives directly with Kemlu RI (peduliwni.kemlu.go.id) or local authorities.",
      demoContactWarning:
        "Demo/seed contacts shown here are placeholders — never rely on them in a real emergency.",
      sourcesNote:
        "Automated feeds (US, UK, CA, GDACS) reflect third-party assessments and may differ from official Indonesian guidance.",
      footerTitle: "Geopolitical & Travel Safety Disclaimer",
      footerSummary:
        "SENTINEL is an independent informational tool—not an official Kemlu RI advisory. Risk levels, third-party feeds, and checklists are for situational awareness only and do not constitute legal, visa, security, or insurance advice.",
      readFull: "Read full disclaimer",
      modalTitle: "Geopolitical & Travel Advisory Disclaimer",
      modalSubtitle: "Important scope, methodology, and legal limitations",
      close: "Close",
      sections: [
        {
          heading: "1. Non-Official Status (No Kemlu RI Affiliation)",
          body: "SENTINEL is an independent informational platform and is not affiliated with, endorsed by, or an official advisory of the Ministry of Foreign Affairs of the Republic of Indonesia (Kemlu RI) or any Indonesian diplomatic mission (KBRI). It does not replace official directives from peduliwni.kemlu.go.id or Safe Travel Kemlu.",
        },
        {
          heading: "2. Foreign-Source Perspective & Methodology Bias",
          body: "Automated risk signals aggregated from the U.S. State Department, UK FCDO, Government of Canada, and GDACS reflect those entities' threat assessments for their own nationals. Diplomatic posture, visa rules, and security risks for Indonesian passport holders may differ significantly.",
        },
        {
          heading: "3. Rapidly Evolving Events & Demo/Seed Data",
          body: "Geopolitical crises, airspace closures, and civil unrest can change faster than cached or periodic feed syncs. Information is provided 'as is' without guarantees of completeness or real-time accuracy. In demo or seed mode, embassy hotlines and addresses are placeholders and must never be relied upon during an emergency.",
        },
        {
          heading: "4. Not Legal, Visa, Security, or Insurance Advice",
          body: "Risk tiers (L1–L4) and WNI document checklists are for general situational awareness only. Travel insurance policies typically depend on official government advisories rather than third-party tools. Travelers remain solely responsible for their own travel decisions and compliance with host-country laws.",
        },
        {
          heading: "5. Cartographic & Sovereignty Neutrality",
          body: "Map boundaries, country names, and territorial classifications are displayed for geographic reference only and do not imply any political stance or recognition regarding sovereignty or territorial disputes.",
        },
      ],
    },
  },
  id: {
    brandSubtitle: "Keamanan Perjalanan Geopolitik bagi Pemegang Paspor RI",
    loadingRadar: "Memulai Radar",
    loadingSentinel: "Memuat SENTINEL",
    auth: {
      logIn: "Masuk",
      register: "Daftar",
      signOut: "Keluar",
      signedInAs: "Masuk sebagai",
      signInTitle: "Masuk ke SENTINEL",
      registerTitle: "Buat Akun Pelancong WNI",
      forgotTitle: "Atur Ulang Kata Sandi",
      signInSubtitle: "Akses daftar pantau dan catatan perjalanan Anda.",
      registerSubtitle: "Simpan destinasi dan pantau pembaruan keamanan.",
      forgotSubtitle: "Masukkan email terdaftar untuk menerima tautan reset.",
      tabSignIn: "Masuk",
      tabRegister: "Daftar",
      emailLabel: "Alamat Email",
      passwordLabel: "Kata Sandi",
      fullNameLabel: "Nama Lengkap",
      confirmPasswordLabel: "Konfirmasi Kata Sandi",
      forgotPasswordLink: "Lupa kata sandi?",
      backToSignIn: "Kembali ke Masuk",
      submitSignIn: "Masuk",
      submitRegister: "Buat Akun",
      submitForgot: "Kirim Tautan Reset",
      submitting: "Mohon tunggu...",
      orContinueWith: "atau",
      noAccountPrompt: "Belum punya akun?",
      hasAccountPrompt: "Sudah punya akun?",
      resetSentMessage: "Jika email tersebut terdaftar, tautan reset telah dikirim.",
    },
    onboarding: {
      searchPlaceholder: "Cari cepat keamanan negara (mis. Somalia)",
      begin: "Mulai",
      skipToMap: "Lewati ke Peta",
      globalFeed: "Feed Global",
      safetyLevels: "Tingkat keamanan (L1–L4)",
      riskGuideAria: "Lihat panduan tingkat risiko",
      riskGuideTitle: "Panduan Tingkat Risiko",
      riskL1: "Risiko Rendah — kewaspadaan normal",
      riskL2: "Waspada — kehati-hatian ekstra",
      riskL3: "Waspada Tinggi — pertimbangkan ulang perjalanan",
      riskL4: "Kritis — jangan bepergian",
      bulletinsAndChecklist: "Buletin & daftar periksa",
      kbriAndEmergency: "KBRI & kontak darurat",
    },
    risk: {
      l1Badge: "TINGKAT 1 • RISIKO RENDAH",
      l1Sub: "KEWASPADAAN NORMAL",
      l2Badge: "TINGKAT 2 • WASPADA",
      l2Sub: "TINGKATKAN KEHATI-HATIAN",
      l3Badge: "TINGKAT 3 • WASPADA TINGGI",
      l3Sub: "PERTIMBANGKAN ULANG PERJALANAN",
      l4Badge: "TINGKAT 4 • RISIKO KRITIS",
      l4Sub: "JANGAN BEPERGIAN — RISIKO TINGGI",
      guideTitle: "Panduan Tingkat Risiko",
      guideL1: "Risiko Rendah — kewaspadaan normal",
      guideL2: "Waspada — kehati-hatian ekstra",
      guideL3: "Waspada Tinggi — pertimbangkan ulang perjalanan",
      guideL4: "Kritis — jangan bepergian",
    },
    platform: {
      searchSectionTitle: "Pencarian Keamanan Destinasi",
      searchIndexHint: "Indeks global · 20 prioritas terverifikasi WNI + semua negara",
      searchPlaceholder: "Cari negara tujuan (mis. Jepang, Malaysia, Arab Saudi, Suriah...)",
      searchButton: "Cari",
      searchingButton: "Mencari...",
      resetView: "Atur Ulang Peta",
      filterAll: "Semua",
      filterLow: "L1 Rendah",
      filterElevated: "L2–L3 Waspada",
      filterCritical: "L4 Kritis",
      mapTitle: "Peta Keamanan & Ancaman Global",
      mapSubtitle: "Klik pin untuk melihat buletin keamanan dan kontak KBRI",
      advisoriesTitle: "Buletin Keamanan Aktif",
      advisoriesEmpty: "Belum ada buletin ancaman aktif untuk destinasi ini.",
      sourceLabel: "Sumber",
      lastUpdated: "Diperbarui",
      embassyTitle: "Perwakilan RI Terdekat (KBRI)",
      embassyAddress: "Alamat",
      embassyHotline: "Hotline WNI 24/7",
      embassyLocalEmergency: "Darurat Lokal",
      embassyEmail: "Email Konsuler",
      watchlistTitle: "Daftar Pantau",
      watchlistEmpty: "Belum ada destinasi tersimpan.",
      watchlistSignInHint: "Masuk sebagai pelancong WNI untuk menyimpan destinasi & catatan.",
      saveToWatchlist: "Simpan ke Pantau",
      savedInWatchlist: "Tersimpan",
      addNote: "Tambah catatan",
      editNote: "Ubah catatan",
      saveNote: "Simpan",
      cancel: "Batal",
      notePlaceholder: "mis. Tanggal terbang, area hotel, kontak KBRI...",
      checklistTitle: "Daftar Periksa Masuk Negara",
      navSearch: "Cari",
      navMap: "Peta",
      navAlerts: "Peringatan",
      navChecklist: "Daftar",
      adminConsole: "Konsol Administrator",
      syncLiveApi: "Sinkronisasi API",
      syncing: "Menyinkronkan…",
      lastSynced: "Terakhir disinkronkan",
    },
    checklist: {
      title: "Daftar Periksa Sebelum Berangkat",
      subtitle: "Dokumen penting & langkah keamanan bagi pelancong WNI",
      completedOf: "selesai",
      printChecklist: "Cetak Daftar",
      addCustomPlaceholder: "Tambah pengingat khusus (mis. PDF asuransi perjalanan)...",
      addButton: "Tambah",
      emptyState: "Belum ada item daftar periksa.",
      mandatoryBadge: "Wajib",
      recommendedBadge: "Disarankan",
    },
    disclaimer: {
      onboardingNote:
        "Alat kesadaran situasional independen — bukan imbauan resmi Kemlu RI.",
      kbriWarning:
        "Selalu pastikan nomor darurat dan arahan resmi langsung melalui Kemlu RI (peduliwni.kemlu.go.id) atau otoritas setempat.",
      demoContactWarning:
        "Kontak demo/seed di sini bersifat simulasi — jangan digunakan dalam keadaan darurat nyata.",
      sourcesNote:
        "Feed otomatis (AS, Inggris, Kanada, GDACS) mencerminkan penilaian pihak ketiga dan dapat berbeda dari panduan resmi Indonesia.",
      footerTitle: "Penafian Geopolitik & Keselamatan Perjalanan",
      footerSummary:
        "SENTINEL adalah platform informasi independen—bukan imbauan resmi Kemlu RI. Tingkat risiko, feed pihak ketiga, dan daftar periksa hanya untuk kesadaran situasional dan bukan merupakan nasihat hukum, visa, keamanan, atau asuransi.",
      readFull: "Baca penafian lengkap",
      modalTitle: "Penafian Geopolitik & Imbauan Perjalanan",
      modalSubtitle: "Batasan cakupan, metodologi sumber, dan tanggung jawab",
      close: "Tutup",
      sections: [
        {
          heading: "1. Status Non-Resmi (Bukan Layanan Kemlu RI)",
          body: "SENTINEL adalah platform informasi independen dan tidak berafiliasi dengan, tidak didukung oleh, serta bukan merupakan imbauan resmi Kementerian Luar Negeri RI (Kemlu RI) maupun Perwakilan RI (KBRI). Platform ini tidak menggantikan arahan resmi dari peduliwni.kemlu.go.id atau Safe Travel Kemlu.",
        },
        {
          heading: "2. Perspektif Sumber Asing & Bias Metodologi",
          body: "Sinyal risiko otomatis dari U.S. State Department, UK FCDO, Pemerintah Kanada, dan GDACS mencerminkan penilaian ancaman bagi warga negara masing-masing. Sikap diplomatik, aturan visa, dan risiko keamanan bagi pemegang paspor RI dapat berbeda secara signifikan.",
        },
        {
          heading: "3. Situasi Cepat Berubah & Data Demo/Seed",
          body: "Krisis geopolitik, penutupan ruang udara, dan kerusuhan sipil dapat berubah lebih cepat daripada pembaruan cache atau sinkronisasi berkala. Informasi disajikan 'apa adanya' tanpa jaminan kelengkapan atau akurasi waktu nyata. Pada mode demo atau seed, hotline dan alamat KBRI bersifat simulasi dan tidak boleh digunakan saat darurat nyata.",
        },
        {
          heading: "4. Bukan Nasihat Hukum, Visa, Keamanan, atau Asuransi",
          body: "Tingkat risiko (L1–L4) dan daftar periksa dokumen WNI hanya untuk kesadaran situasional umum. Polis asuransi perjalanan umumnya merujuk pada imbauan resmi pemerintah, bukan platform pihak ketiga. Pelancong bertanggung jawab penuh atas keputusan perjalanan dan kepatuhan hukum negara tujuan.",
        },
        {
          heading: "5. Netralitas Kartografi & Kedaulatan",
          body: "Batas peta, nama negara, dan klasifikasi wilayah ditampilkan hanya untuk referensi geografis dan tidak menunjukkan sikap politik atau pengakuan atas kedaulatan maupun sengketa wilayah.",
        },
      ],
    },
  },
};
