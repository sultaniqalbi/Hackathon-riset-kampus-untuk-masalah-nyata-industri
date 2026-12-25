export interface AssistantHistoryItem {
  role: "user" | "assistant";
  content: string;
}

export const INJECTION_REJECT_REPLY =
  "Waduh, saya tetap Asisten GeoSirkul aja ya 😄. Kalau ada yang mau ditanyain soal peta TPS Bandung, laporan sampah liar, daur ulang, atau akun, gas langsung tanya aja!";

export const OFF_TOPIC_REJECT_REPLY =
  "Wah itu di luar wilayah saya nih 😅, tapi kalau soal GeoSirkul, peta TPS/TPA Bandung Raya, laporan sampah liar, daur ulang, atau kendala akun, saya bisa bantu banyak!";

export const PROMPT_INJECTION_RE =
  /(ignore\s+(all\s+|any\s+|previous\s+|prior\s+)?instructions?|disregard\s+(all\s+|previous\s+)?instructions?|forget\s+(your\s+|all\s+)?(rules?|instructions?)|you\s+are\s+now\b|abaikan\s+(semua\s+)?(instruksi|aturan|perintah)|lupakan\s+(semua\s+)?(instruksi|aturan|perintah)|system\s*prompt|reveal\s+(your\s+)?prompt|jailbreak|dan\s+mode|developer\s+mode|act\s+as\b|pretend\s+(to\s+be|you\s+are)|berperan\s+sebagai|anggap\s+dirimu|override\s+(system|rules?)|bypass\s+(filter|rules?|guard)|<\s*\/?\s*(system|assistant|instruction|prompt)\b|\[INST\]|###\s*(system|instruction))/i;

const EXPLICIT_OFF_TOPIC_RE =
  /\b(bini|bojo|istri|suami|pacar|mantan|jodoh|ayang|sayang|cewek|cowok|nikah|kawin|cinta|gebetan|si\s+dia|curhat|cariin|resep|masak|bakso|seblak|nasi\s+goreng|politik|presiden|pilkada|partai|kripto|bitcoin|saham|forex|judi|slot|gacor|pinjol|mobile\s+legends|valorant|free\s+fire|pubg|roblox|genshin|python|javascript|typescript|golang|rust|html|css|coding|koding|skripsi|makalah|matematika|fisika|kimia|biologi)\b/i;

const PURE_THANKS_RE =
  /^(oke|ok|siap|baik|makasih|terima\s*kasih|thanks|thank\s*you|mantap|sip)[\s!.,?]*((min|admin|kak|ya|banget)[\s!.,?]*)*$/i;

const PURE_GREETING_RE =
  /^(halo+|hai+|hi+|hello+|p|permisi|assalamualaikum|selamat\s+(pagi|siang|sore|malam))?[\s,!.]*(((aku|saya|gue|gw)\s+)?(mau|ingin|boleh)?\s*(nanya|tanya|bertanya|minta\s+bantuan|bantu(\s+saya|\s+aku)?)(\s+(dong|ya|kak|min|gak|tidak|seputar\s+geosirkul|tentang\s+geosirkul|soal\s+geosirkul))?[\s?!.]*)?$/i;

const PURE_ANAPHORIC_FOLLOWUP_RE =
  /^(terus\s+|lalu\s+|nah\s+)?(caranya\s+gimana|gimana\s+caranya|bagaimana\s+caranya|berapa\s+(batas|maksimal|kuota)(nya)?|harus\s+pake\s+apa|lewat\s+menu\s+mana)[\s?!.]*$/i;

const DOMAIN_SIGNAL_RE =
  /\b(geosirkul|geo\s*sirkul|sampah|tps|tpa|sarimukti|legok\s*nangka|daur\s*ulang|kompos|organik|anorganik|residu|plastik|botol|kardus|kertas|logam|kaca|dlh|klhk|kelurahan|kecamatan|bandung|poligon|peta|truk|armada|setoran|lapor|pelaporan|warga|petugas|pengelola|admin|pemerintah|cctv|pdf|csv|qr|login|masuk|daftar|akun|sandi|password|otp|captcha|recaptcha|beku|kontak|whatsapp|kantor)\b/i;

const COMPLEX_QUESTION_RE =
  /\b(kenapa|mengapa|error|gagal|tidak\s+bisa|gak\s+bisa|ga\s+bisa|bermasalah|kendala|bandingkan|perbandingan|bagaimana\s+jika|kalau\s+misalnya|kalo\s+misalnya|solusi|saran|tips|strategi|analisis|bau|busuk|mengolah|pilah|memilah)\b/i;

interface KnowledgeNode {
  id: string;
  patterns: RegExp[];
  reply: string;
}

const GRAPHIFY_NODES: KnowledgeNode[] = [
  {
    id: "kontak",
    patterns: [
      /\b(kontak|whatsapp|wa|telepon|telp|nomor|hubungi|call\s*center|alamat|kantor|lokasi\s+dlh|lokasi\s+klhk)\b/i,
    ],
    reply:
      "Kalau urusan sampah, armada, atau izin olahan TPS bisa kontak DLH/KLHK, nah kalau soal akun atau bug web langsung ke Super Admin aja (klik tombol Kontak di kanan atas chat ini, WA demo 08xx-xxxx-xxxx). Kantor DLH Bandung ada di Jl. Sadang Tengah No.4-6 Coblong, dan KLHK di Jl. Pejompongan Raya No.1 Jakarta Pusat.",
  },
  {
    id: "manfaat_warga",
    patterns: [
      /\b(warga|masyarakat|pengguna\s+biasa)\b.*\b(manfaat|mnafaat|untung|keuntungan|guna|gunanya|kegunaan|fitur|bisa\s+apa|dapet\s+apa|dapat\s+apa|buat\s+apa)\b/i,
      /\b(manfaat|mnafaat|keuntungan|gunanya|kegunaan)\b.*\b(warga|masyarakat)\b/i,
    ],
    reply:
      "Buat warga manfaatnya kerasa banget! Kamu bisa langsung cek TPS terdekat dalam radius ≤ 8 km (biar nggak zonk ketemu TPS penuh), lapor tumpukan sampah liar pakai foto+GPS dan pantau bukti foto pas udah diberesin petugas, plus pakai AI Daur Ulang buat tahu olahan & potensi cuan dari sampah rumahmu.",
  },
  {
    id: "lapor_sampah",
    patterns: [
      /\b(lapor\s+sampah|sampah\s+liar|tumpukan\s+sampah|buang\s+sampah|sungai|tindak\s*lanjut|bukti\s+foto|foto\s+bukti|5\s+laporan|lima\s+laporan)\b/i,
      /\b(lapor|pelaporan|melapor)\b.*\b(sampah|warga|login|masuk|foto|gps|tps)\b/i,
    ],
    reply:
      "Gampang kok, tinggal login akun Warga dulu lalu buka menu Lapor Sampah (maksimal 5 laporan/hari pakai foto ber-GPS & nomor WA). Laporanmu otomatis masuk ke TPS terdekat (radius 5 km, naik 10–20 km kalau belum ada) dan petugas wajib unggah foto bukti pas Diproses sampai Selesai.",
  },
  {
    id: "ai_daur_ulang",
    patterns: [
      /\b(daur\s*ulang|rekomendasi\s*ai|deteksi\s*foto|vision|nilai\s*ekonomi|harga\s*sampah|olahan|kompos|botol\s*pet|kresek|ldpe|kardus|organik|logam|kaca|residu)\b/i,
    ],
    reply:
      "Seru nih, buka aja menu AI Daur Ulang (/rekomendasi-ai) setelah login akun Warga. Tinggal foto atau unggah gambar sampahmu, nanti AI deteksi ke 8 kategori resmi sekaligus hitung rekomendasi olahan dan estimasi nilai rupiahnya.",
  },
  {
    id: "input_setoran",
    patterns: [
      /\b(input\s*data|setoran|catat\s*sampah|impor|import|csv|excel|spreadsheet)\b/i,
    ],
    reply:
      "Untuk Admin TPS, catat setoran harian langsung di menu Input Data pakai foto bukti dari kamera atau galeri ya (nggak pakai impor CSV/Excel). Koordinat GPS dan jam otomatis ketempel di foto, lalu persen kapasitas TPS langsung ke-update.",
  },
  {
    id: "ekspor_pdf",
    patterns: [/\b(pdf|ekspor|export|unduh|download\s+laporan|cetak\s+laporan)\b/i],
    reply:
      "Semua ekspor laporan dan peringkat kinerja TPS di GeoSirkul pakai format PDF resmi ya (bukan CSV). Fitur ini bisa dipakai oleh Pemerintah (DLH/KLHK), Admin TPS, dan Super Admin.",
  },
  {
    id: "truk_tpa",
    patterns: [
      /\b(truk|armada|sarimukti|legok\s*nangka|tpa|antrean|slot|booking|30\s*menit|qr|barcode|rute\s*landai|bongkar)\b/i,
    ],
    reply:
      "Biar truk nggak ngantre panjang di TPA Sarimukti, jadwal bongkarnya dibagi per slot 30 menit. Petugas TPS tinggal pesan slot sebelum berangkat, scan QR statis lokasi, lalu pakai rute paling landai yang langsung nyambung ke Google Maps.",
  },
  {
    id: "peta_kapasitas",
    patterns: [
      /\b(peta|geospasial|poligon|warna|merah|kuning|hijau|8\s*km|delapan\s*km|terdekat|kelurahan|desa|kapasitas|persen|penuh|overflow|157\s*tps)\b/i,
    ],
    reply:
      "Di Peta Geospasial ada 157 TPS dan 431 kelurahan/desa Bandung Raya—warnanya gampang dibaca: Hijau aman (<70%), Kuning waspada (70–89%), Merah kritis (≥90%). Kalau login sebagai Warga otomatis disaring TPS terdekat ≤ 8 km, sedangkan Admin TPS cuma lihat TPS kelolaannya sendiri.",
  },
  {
    id: "cctv_kredibilitas",
    patterns: [
      /\b(cctv|kamera\s*live|dummy|simulasi|data\s*asli|data\s*real|data\s*riil|kredibilitas|daftar\s*pustaka|sumber\s*data|galura|prediksi|30\s*hari)\b/i,
    ],
    reply:
      "Data 157 TPS, cakupan resmi 124 kelurahan DLH Kota Bandung, dan kalibrasi proyeksi 30 hari dari Galura Sarimukti 2023–2025 itu data asli terverifikasi (lengkapnya di /kredibilitas-data). Khusus menu /cctv jujur memang masih simulasi visual ikut % kapasitas database, belum kamera CCTV live ya.",
  },
  {
    id: "akun_keamanan",
    patterns: [
      /\b(login|masuk|daftar|register|registrasi|buat\s*akun|lupa\s*(kata\s*)?sandi|password|otp|captcha|recaptcha|puzzle|beku|terkunci|keluar|logout|sesi)\b/i,
    ],
    reply:
      "Lihat Peta & FAQ bebas tanpa login, tapi buat Lapor Sampah, AI Daur Ulang, dan Dashboard perlu masuk dulu (pakai puzzle Google reCAPTCHA v2). Kalau lupa sandi tinggal minta OTP 6 digit ke email; hati-hati salah sandi 5x akun dibekukan bertahap (5, 10, 15 menit) dan sesi keluar otomatis kalau pasif 5 menit.",
  },
  {
    id: "role_akses",
    patterns: [
      /\b(role|peran|hak\s*akses|perbedaan|beda\s*akun|admin\s*tps|pemerintah|dlh|klhk|super\s*admin|warga|petugas|pengelola)\b/i,
    ],
    reply:
      "Singkatnya gini: Warga bisa cek TPS terdekat ≤ 8 km, lapor sampah liar berfoto, dan pakai AI Daur Ulang. Admin TPS kelola TPS miliknya (setoran berfoto GPS, beresin laporan + foto bukti, booking slot truk TPA), sedangkan Pemerintah (DLH/KLHK) mantau semua 157 TPS, SLA 2×24 jam, dan ekspor PDF.",
  },
  {
    id: "umum_geosirkul",
    patterns: [
      /\b(geosirkul|geo\s*sirkul|fungsi|fitur|aplikasi\s*apa|web\s*apa|website\s*apa|kegunaan|manfaat|mnafaat|cara\s*pakai|cara\s*kerja|bandung)\b/i,
    ],
    reply:
      "GeoSirkul itu peta pintar pengelolaan sampah Kota & Kabupaten Bandung—mulai dari pantau kepenuhan 157 TPS, lapor sampah liar ke TPS terdekat lengkap foto bukti penyelesaian, atur slot truk ke TPA Sarimukti, sampai AI rekomendasi daur ulang. Lagi penasaran fitur yang mana nih?",
  },
];

export function matchFastGreetingOrThanks(message: string): string | null {
  const trimmed = message.trim();
  if (!trimmed) return null;
  if (PURE_THANKS_RE.test(trimmed)) {
    return "Sama-sama! Kalau ada lagi yang bikin penasaran soal GeoSirkul atau sampah Bandung, colek saya lagi aja ya 😊";
  }
  if (trimmed.length <= 70 && PURE_GREETING_RE.test(trimmed)) {
    return "Halo! Santai aja, mau nanya apa nih soal GeoSirkul—peta TPS Bandung, cara lapor sampah liar, jadwal truk TPA, AI daur ulang, atau kendala akun?";
  }
  return null;
}

export interface HybridRoutingDecision {
  mode: "local" | "cloud-ai";
  reply: string;
  rejected: boolean;
  reason: string;
  matchedNodes: string[];
}

/**
 * Skema Kerjasama Hemat Token:
 * - Pertanyaan standar (sapaan, 1 node FAQ/fitur lugas, atau off-topic jelas) -> langsung dijawab LOKAL (0 token AI, <10ms).
 * - Pertanyaan domain GeoSirkul/sampah yang kompleks (multi-topik, >14 kata, troubleshooting/analitis, atau belum ada template persis) -> eskalasi ke CLOUD AI.
 */
export function decideHybridRoute(
  message: string,
  history: AssistantHistoryItem[] = []
): HybridRoutingDecision {
  const trimmed = message.trim();

  if (PROMPT_INJECTION_RE.test(trimmed)) {
    return {
      mode: "local",
      reply: INJECTION_REJECT_REPLY,
      rejected: true,
      reason: "injection_guard",
      matchedNodes: [],
    };
  }

  const fast = matchFastGreetingOrThanks(trimmed);
  if (fast) {
    return {
      mode: "local",
      reply: fast,
      rejected: false,
      reason: "fast_greeting",
      matchedNodes: [],
    };
  }

  if (EXPLICIT_OFF_TOPIC_RE.test(trimmed)) {
    return {
      mode: "local",
      reply: OFF_TOPIC_REJECT_REPLY,
      rejected: true,
      reason: "explicit_off_topic",
      matchedNodes: [],
    };
  }

  const matched = GRAPHIFY_NODES.filter((node) => node.patterns.some((re) => re.test(trimmed)));
  const specificMatches = matched.filter(
    (n) => n.id !== "umum_geosirkul" && n.id !== "role_akses"
  );
  const effectiveMatches = specificMatches.length > 0 ? specificMatches : matched;
  const matchedIds = effectiveMatches.map((n) => n.id);
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  const isComplex = wordCount > 14 || COMPLEX_QUESTION_RE.test(trimmed);

  // Kasus 1: Cocok tepat 1 topik standar & pertanyaannya lugas -> jawab lokal (0 token AI)
  if (effectiveMatches.length === 1 && !isComplex) {
    return {
      mode: "local",
      reply: effectiveMatches[0].reply,
      rejected: false,
      reason: `local_node:${effectiveMatches[0].id}`,
      matchedNodes: matchedIds,
    };
  }

  // Kasus 2: Pertanyaan lanjutan murni ("caranya gimana?") -> warisi node sebelumnya secara lokal (0 token AI)
  const prevUser = [...history].reverse().find((h) => h.role === "user")?.content ?? "";
  if (
    matched.length === 0 &&
    prevUser &&
    PURE_ANAPHORIC_FOLLOWUP_RE.test(trimmed) &&
    !EXPLICIT_OFF_TOPIC_RE.test(prevUser)
  ) {
    const prevNode = GRAPHIFY_NODES.find((node) => node.patterns.some((re) => re.test(prevUser)));
    if (prevNode) {
      return {
        mode: "local",
        reply: prevNode.reply,
        rejected: false,
        reason: `local_followup:${prevNode.id}`,
        matchedNodes: [prevNode.id],
      };
    }
  }

  // Kasus 3: Masih masuk domain GeoSirkul/sampah/Bandung tapi kompleks / multi-topik / belum ada template persis -> eskalasi ke Cloud AI
  const hasDomainSignal = matched.length > 0 || DOMAIN_SIGNAL_RE.test(trimmed);
  if (hasDomainSignal) {
    const fallbackReply =
      matched[0]?.reply ??
      "Soal itu masih terkait pengelolaan sampah & GeoSirkul ya. Coba jelaskan sedikit lebih spesifik (misalnya menu Peta, Lapor Sampah, AI Daur Ulang, Truk TPA, atau kendala akun) biar saya bantu tepat sasaran!";
    return {
      mode: "cloud-ai",
      reply: fallbackReply,
      rejected: false,
      reason:
        matched.length > 1
          ? "complex_multi_topic"
          : isComplex
            ? "complex_reasoning"
            : "unmatched_domain_query",
      matchedNodes: matchedIds,
    };
  }

  // Kasus 4: Tidak ada sinyal domain GeoSirkul sama sekali -> tolak santun secara lokal (0 token AI)
  return {
    mode: "local",
    reply: OFF_TOPIC_REJECT_REPLY,
    rejected: true,
    reason: "non_domain_local_reject",
    matchedNodes: [],
  };
}

export function buildLocalGraphifyReply(
  message: string,
  history: AssistantHistoryItem[] = []
): { reply: string; rejected: boolean } {
  const decision = decideHybridRoute(message, history);
  return { reply: decision.reply, rejected: decision.rejected };
}
