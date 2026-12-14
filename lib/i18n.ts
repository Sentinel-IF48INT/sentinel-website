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
      riskL1: "Low — normal precautions",
      riskL2: "Elevated — extra caution",
      riskL3: "Elevated — reconsider trip",
      riskL4: "Critical — do not travel",
      bulletinsAndChecklist: "Safety bulletins & entry checklist",
      kbriAndEmergency: "Nearest KBRI & emergency contacts",
    },
    risk: {
      l1Badge: "LEVEL 1 • LOW RISK",
      l1Sub: "NORMAL PRECAUTIONS",
      l2Badge: "LEVEL 2 • ELEVATED RISK",
      l2Sub: "EXERCISE EXTRA CAUTION",
      l3Badge: "LEVEL 3 • HIGH CAUTION",
      l3Sub: "RECONSIDER NON-ESSENTIAL TRAVEL",
      l4Badge: "LEVEL 4 • CRITICAL RISK",
      l4Sub: "DO NOT TRAVEL — HIGH RISK",
      guideTitle: "Risk Level Guide",
      guideL1: "Low — normal precautions",
      guideL2: "Elevated — extra caution",
      guideL3: "Elevated — reconsider trip",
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
      riskL1: "Rendah — kewaspadaan normal",
      riskL2: "Waspada — kehati-hatian ekstra",
      riskL3: "Tinggi — pertimbangkan ulang perjalanan",
      riskL4: "Kritis — jangan bepergian",
      bulletinsAndChecklist: "Buletin & daftar periksa",
      kbriAndEmergency: "KBRI & kontak darurat",
    },
    risk: {
      l1Badge: "TINGKAT 1 • RISIKO RENDAH",
      l1Sub: "KEWASPADAAN NORMAL",
      l2Badge: "TINGKAT 2 • RISIKO WASPADA",
      l2Sub: "TINGKATKAN KEHATI-HATIAN",
      l3Badge: "TINGKAT 3 • RISIKO TINGGI",
      l3Sub: "PERTIMBANGKAN ULANG PERJALANAN",
      l4Badge: "TINGKAT 4 • RISIKO KRITIS",
      l4Sub: "JANGAN BEPERGIAN — RISIKO TINGGI",
      guideTitle: "Panduan Tingkat Risiko",
      guideL1: "Rendah — kewaspadaan normal",
      guideL2: "Waspada — kehati-hatian ekstra",
      guideL3: "Tinggi — pertimbangkan ulang perjalanan",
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
  },
};
