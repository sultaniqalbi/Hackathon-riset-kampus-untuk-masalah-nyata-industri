export interface AssistantHistoryItem {
  role: "user" | "assistant";
  content: string;
}

export const INJECTION_REJECT_REPLY =
  "Waduh, aku tetap jadi Asisten GeoSirkul aja ya. Kalau ada yang mau ditanyain soal sampah, peta TPS Bandung, laporan sampah liar, atau akun, langsung tanya aja!";

export const OFF_TOPIC_REJECT_REPLIES = [
  "Wah itu di luar wilayahku nih 😅. Kalau soal sampah Bandung, cara manfaatin sampah, peta TPS, atau fitur GeoSirkul, aku siap bantu!",
  "Haha, yang itu aku nggak megang nih. Tapi kalau urusan pilah sampah, ide daur ulang, TPS terdekat, atau laporan sampah liar, gas tanya aja!",
];

export const OFF_TOPIC_REJECT_REPLY = OFF_TOPIC_REJECT_REPLIES[0];

const FRIENDLY_FALLBACK_REPLIES = [
  "Hmm, aku pengen bantu tepat nih biar nggak salah jawab. Kamu lagi nanya soal cara mengolah/memilah sampah di rumah, lokasi TPS terdekat, lapor sampah liar, atau fitur lain di GeoSirkul?",
  "Ceritain dikit lagi dong maksudmu, misalnya jenis sampahnya apa atau menu mana yang lagi dibuka. Aku langsung bantu kasih jalan paling praktisnya!",
  "Boleh diperjelas dikit ya? Misalnya kamu mau tahu sampah itu bisa dijual/dipakai ulang jadi apa, cari TPS aman terdekat, atau ada kendala pas login?",
];

// Normalisasi singkatan & bahasa santai Indonesia (terinspirasi dataset nasalsabila/kamus-alay)
const SLANG_MAP: Record<string, string> = {
  pen: "ingin",
  pengen: "ingin",
  pgn: "ingin",
  mo: "mau",
  yg: "yang",
  yng: "yang",
  gak: "tidak",
  ga: "tidak",
  nggak: "tidak",
  ngga: "tidak",
  gk: "tidak",
  tdk: "tidak",
  pake: "pakai",
  dipake: "dipakai",
  kepake: "dipakai",
  pakein: "pakai",
  gunain: "gunakan",
  digunain: "digunakan",
  manfaatin: "manfaatkan",
  dimanfaatin: "dimanfaatkan",
  olahin: "olah",
  diolahin: "diolah",
  tau: "tahu",
  tw: "tahu",
  dpt: "dapat",
  dapet: "dapat",
  bkn: "bukan",
  bgt: "banget",
  bener: "benar",
  gmn: "gimana",
  gmna: "gimana",
  gmana: "gimana",
  dgn: "dengan",
  utk: "untuk",
  bt: "buat",
  hrs: "harus",
  mnafaat: "manfaat",
  manfat: "manfaat",
  smapah: "sampah",
  smph: "sampah",
  smua: "semua",
  aja: "saja",
  lg: "lagi",
  blm: "belum",
  udh: "sudah",
  udah: "sudah",
  sdh: "sudah",
  sy: "saya",
  gw: "aku",
  gue: "aku",
  lu: "kamu",
  lo: "kamu",
};

export function normalizeColloquialId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s?!.,/]/gu, " ")
    .replace(/(.)\1{2,}/g, "$1$1")
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => {
      const bare = tok.replace(/[?!.,]+$/g, "");
      const mapped = SLANG_MAP[bare];
      return mapped ?? tok;
    })
    .join(" ");
}

function pickFreshReply(candidates: string[], history: AssistantHistoryItem[]): string {
  const recentAssistant = history
    .filter((h) => h.role === "assistant")
    .slice(-2)
    .map((h) => h.content.trim());
  const unused = candidates.filter((c) => !recentAssistant.includes(c.trim()));
  const pool = unused.length > 0 ? unused : candidates;
  return pool[Math.floor(Math.random() * pool.length)];
}

export const PROMPT_INJECTION_RE =
  /(ignore\s+(all\s+|any\s+|previous\s+|prior\s+)?instructions?|disregard\s+(all\s+|previous\s+)?instructions?|forget\s+(your\s+|all\s+)?(rules?|instructions?)|you\s+are\s+now\b|abaikan\s+(semua\s+)?(instruksi|aturan|perintah)|lupakan\s+(semua\s+)?(instruksi|aturan|perintah)|system\s*prompt|reveal\s+(your\s+)?prompt|jailbreak|dan\s+mode|developer\s+mode|act\s+as\b|pretend\s+(to\s+be|you\s+are)|berperan\s+sebagai|anggap\s+dirimu|override\s+(system|rules?)|bypass\s+(filter|rules?|guard)|<\s*\/?\s*(system|assistant|instruction|prompt)\b|\[INST\]|###\s*(system|instruction))/i;

const EXPLICIT_OFF_TOPIC_RE =
  /\b(bini|bojo|istri|suami|pacar|mantan|jodoh|ayang|sayang|cewek|cowok|nikah|kawin|cinta|gebetan|si\s+dia|curhat|cariin|resep|masak|bakso|seblak|nasi\s+goreng|politik|presiden|pilkada|partai|kripto|bitcoin|saham|forex|judi|slot|gacor|pinjol|mobile\s+legends|valorant|free\s+fire|pubg|roblox|genshin|python|javascript|typescript|golang|rust|html|css|coding|koding|skripsi|makalah|matematika|fisika|kimia|biologi)\b/i;

const PURE_THANKS_RE =
  /^(oke+|ok+|siap+|baik+|oh+\s*gitu|o+\s*gitu|paham|ngerti|makasih|terima\s*kasih|thanks|thank\s*you|mantap+|keren+|sip+|sip\s*deh|oke\s*deh|gas+)[\s!.,?]*((min|admin|kak|bang|bro|ya|yaa|banget|banyak|deh|dong|nih|infonya)[\s!.,?]*)*$/i;

const PURE_GREETING_RE =
  /^(halo+|hai+|hii+|hi+|hello+|hey+|p+|permisi|assalam\w*|pagi+|siang+|sore+|malam+|selamat\s+(pagi|siang|sore|malam))([\s,!.]*(juga|min|admin|kak|bang|bro|gan|semua|semuanya|ya|yaa|dok|sis|bestie|teman))?[\s,!.]*(((aku|saya|gue|gw)\s+)?(mau|ingin|boleh)?\s*(nanya|tanya|bertanya|ngobrol|minta\s+bantuan|bantu(\s+saya|\s+aku)?)(\s+(dong|ya|kak|min|gak|tidak|seputar\s+geosirkul|tentang\s+geosirkul|soal\s+geosirkul))?[\s?!.]*)?$/i;

const SMALL_TALK_RE =
  /^(apa\s+kabar|gimana\s+kabar|kabar\s+baik|lagi\s+apa|kamu\s+siapa|siapa\s+kamu|nama\s*mu\s+siapa|siapa\s+nama\s*mu|kenalan\s+dong|halo\s+bot|hai\s+bot|bisa\s+bantu\s+apa|kamu\s+bisa\s+apa)[\s?!.,]*$/i;

const PURE_ANAPHORIC_FOLLOWUP_RE =
  /^(terus\s+|lalu\s+|nah\s+)?(caranya\s+gimana|gimana\s+caranya|bagaimana\s+caranya|berapa\s+(batas|maksimal|kuota)(nya)?|harus\s+pake\s+apa|lewat\s+menu\s+mana)[\s?!.]*$/i;

const DOMAIN_SIGNAL_RE =
  /\b(geosirkul|geo\s*sirkul|sampah|tps|tpa|sarimukti|legok\s*nangka|daur\s*ulang|reuse|upcycle|kompos|eco\s*enzyme|ecobrick|maggot|bsf|bank\s*sampah|pengepul|organik|anorganik|residu|b3|plastik|botol|aqua|galon|pet|kresek|kardus|kertas|koran|dus|box|logam|kaleng|aluminium|besi|kaca|beling|toples|jelantah|dlh|klhk|kelurahan|kecamatan|bandung|poligon|peta|truk|armada|setoran|lapor|pelaporan|warga|petugas|pengelola|admin|pemerintah|cctv|pdf|csv|qr|login|masuk|daftar|akun|sandi|password|otp|captcha|recaptcha|beku|kontak|whatsapp|kantor|dipakai|digunakan\s+kembali|dimanfaatkan|diolah|dijual|dibuang|buang|jual|olah|mending|mendingan|pilah|memilah|pisah)\b/i;

const COMPLEX_QUESTION_RE =
  /\b(kenapa|mengapa|error|gagal|tidak\s+bisa|bermasalah|kendala|bandingkan|perbandingan|bagaimana\s+jika|kalau\s+misalnya|kalo\s+misalnya|solusi|strategi|analisis|bau|busuk)\b/i;

interface KnowledgeNode {
  id: string;
  patterns: RegExp[];
  replies: string[];
}

const GRAPHIFY_NODES: KnowledgeNode[] = [
  {
    id: "pemanfaatan_reuse",
    patterns: [
      /\b(dipakai\s+(buat|untuk)\s+apa|bisa\s+dipakai|digunakan\s+kembali|pakai\s+ulang|guna\s+ulang|dimanfaatkan|manfaatin|diolah\s+(jadi|buat|untuk)\s+apa|jadi\s+apa|bisa\s+diapain|enaknya\s+diapain|bisa\s+dijual|laku\s+(tidak|gak|ga)|reuse|upcycle|kerajinan|eco\s*enzyme|ecobrick|maggot|bsf|jelantah)\b/i,
      /\b(sampah).*\b(buat\s+apa|untuk\s+apa|dipakai|digunakan|kembali|ulang|jual|cuan|uang|bermanfaat|manfaat)\b/i,
    ],
    replies: [
      "Bisa banget! Banyak sampah rumah yang sebenarnya masih kepake atau bisa jadi cuan:\n• Organik (sisa dapur/sayur): jadi kompos, eco-enzyme, atau pakan maggot.\n• Plastik bersih (botol PET, gelas, kemasan): dipakai ulang jadi wadah/pot, ecobrick, atau dijual ke bank sampah.\n• Kardus & kertas: bisa dipakai ulang buat packing atau dijual kiloan ke pengepul.\n• Kaleng, logam & kaca: tahan lama, bernilai jual dan gampang didaur ulang.\n\nKalau bingung sampahmu masuk kategori mana, foto aja di menu AI Daur Ulang (/rekomendasi-ai) biar langsung keluar ide olahan plus estimasi harganya!",
      "Tentu bisa dipakai kembali! Triknya pisahin dulu dari sisa makanan biar nggak kotor:\n• Botol/toples kaca & plastik kuat bisa langsung dipakai ulang jadi wadah.\n• Kardus/kertas kering & kaleng bersih laku dijual di bank sampah atau TPS 3R.\n• Sisa sayur/buah cocok banget diolah jadi pupuk kompos atau eco-enzyme.\n\nBiar makin pasti, coba unggah fotonya di menu AI Daur Ulang (/rekomendasi-ai) ya. Nanti aku bantu hitung potensi nilai rupiahnya juga!",
    ],
  },
  {
    id: "pilah_sampah",
    patterns: [
      /\b(cara\s+(pilah|memilah|pisah|memisahkan)|bedain|membedakan|perbedaan\s+organik|organik\s+dan\s+anorganik|kategori\s+sampah|jenis\s+sampah|b3|residu)\b/i,
    ],
    replies: [
      "Gampang banget kok, cukup bagi jadi 3 keranjang di rumah:\n1. Organik: sisa makanan, sayur, daun kering (bisa dikompos).\n2. Anorganik: botol plastik, kardus, kertas, kaleng, kaca (pastikan kering & bersih biar laku dijual/didaur ulang).\n3. Residu & B3: popok, tisu kotor, baterai bekas, lampu (pisahin jangan dicampur).\n\nLagi pegang sampah jenis apa nih sekarang?",
    ],
  },
  {
    id: "kontak",
    patterns: [
      /\b(kontak|whatsapp|wa|telepon|telp|nomor|hubungi|call\s*center|alamat|kantor|lokasi\s+dlh|lokasi\s+klhk)\b/i,
    ],
    replies: [
      "Kalau urusan sampah, armada, atau izin olahan TPS bisa kontak DLH/KLHK. Kalau soal akun atau bug web, langsung ke Super Admin aja lewat tombol Kontak di kanan atas chat ini (WA demo 08xx-xxxx-xxxx). Kantor DLH Bandung ada di Jl. Sadang Tengah No.4-6 Coblong, dan KLHK di Jl. Pejompongan Raya No.1 Jakarta Pusat.",
    ],
  },
  {
    id: "manfaat_warga",
    patterns: [
      /\b(warga|masyarakat|pengguna\s+biasa)\b.*\b(manfaat|untung|keuntungan|guna|gunanya|kegunaan|fitur|bisa\s+apa|dapat\s+apa|buat\s+apa)\b/i,
      /\b(manfaat|keuntungan|gunanya|kegunaan)\b.*\b(warga|masyarakat)\b/i,
    ],
    replies: [
      "Buat warga manfaatnya kerasa banget! Kamu bisa langsung cek TPS terdekat dalam radius ≤ 8 km (biar nggak zonk ketemu TPS penuh), lapor tumpukan sampah liar pakai foto+GPS dan pantau bukti foto pas udah diberesin petugas, plus pakai AI Daur Ulang buat tahu olahan & potensi cuan dari sampah rumahmu.",
    ],
  },
  {
    id: "jual_atau_buang",
    patterns: [
      /\b(jual|dijual|olah|diolah)\b.*\b(buang|dibuang)\b/i,
      /\b(buang|dibuang)\b.*\b(jual|dijual|olah|diolah|daur\s*ulang)\b/i,
    ],
    replies: [
      "Simpelnya gini: kalau masih bersih & kering (botol, kardus, kaleng, kaca utuh), JANGAN dibuang dulu — mendingan diolah atau dijual ke bank sampah/TPS 3R. Yang dibuang ke residu cukup yang sudah kotor banget, berminyak, atau campur tisu/popok. Coba sebutin barangnya apa, nanti aku kasih estimasi harga/kg dari data GeoSirkul!",
    ],
  },
  {
    id: "lapor_sampah",
    patterns: [
      /\b(lapor\s+sampah|sampah\s+liar|tumpukan\s+sampah|buang\s+sampah\s+sembarangan|sungai|tindak\s*lanjut|bukti\s+foto|foto\s+bukti|5\s+laporan|lima\s+laporan|lapor\s+(ke\s*mana|kemana|dimana|di\s*mana))\b/i,
      /\b(lapor|pelaporan|melapor)\b.*\b(sampah|warga|login|masuk|foto|gps|tps|sekitar|liar)\b/i,
      /\b(sampah|sekitar|liar|tumpukan)\b.*\b(lapor|pelaporan|melapor)\b/i,
    ],
    replies: [
      "Gampang kok! Kalau ada tumpukan sampah di sekitarmu, tinggal login akun Warga lalu buka menu Lapor Sampah (/lapor-sampah). Upload foto + GPS (maksimal 5 laporan/hari), nanti otomatis masuk ke TPS terdekat (radius 5–20 km) dan petugas wajib kirim foto bukti pas sudah diberesin!",
    ],
  },
  {
    id: "ai_daur_ulang",
    patterns: [
      /\b(daur\s*ulang|rekomendasi\s*ai|deteksi\s*foto|vision|nilai\s*ekonomi|harga\s*sampah|olahan|kompos|botol\s*pet|kresek|ldpe|kardus|organik|logam|kaca|residu)\b/i,
    ],
    replies: [
      "Seru nih, buka aja menu AI Daur Ulang (/rekomendasi-ai) setelah login akun Warga. Tinggal foto atau unggah gambar sampahmu, nanti AI deteksi ke 8 kategori resmi sekaligus kasih ide olahan dan estimasi nilai rupiahnya.",
    ],
  },
  {
    id: "input_setoran",
    patterns: [
      /\b(input\s*data|setoran|catat\s*sampah|impor|import|csv|excel|spreadsheet)\b/i,
    ],
    replies: [
      "Untuk Admin TPS, catat setoran harian langsung di menu Input Data pakai foto bukti dari kamera atau galeri ya (nggak pakai impor CSV/Excel). Koordinat GPS dan jam otomatis ketempel di foto, lalu persen kapasitas TPS langsung ke-update.",
    ],
  },
  {
    id: "ekspor_pdf",
    patterns: [/\b(pdf|ekspor|export|unduh|download\s+laporan|cetak\s+laporan)\b/i],
    replies: [
      "Semua ekspor laporan dan peringkat kinerja TPS di GeoSirkul pakai format PDF resmi ya (bukan CSV). Fitur ini bisa dipakai oleh Pemerintah (DLH/KLHK), Admin TPS, dan Super Admin.",
    ],
  },
  {
    id: "truk_tpa",
    patterns: [
      /\b(truk|armada|sarimukti|legok\s*nangka|tpa|antrean|slot|booking|30\s*menit|qr|barcode|rute\s*landai|bongkar)\b/i,
    ],
    replies: [
      "Biar truk nggak ngantre panjang di TPA Sarimukti, jadwal bongkarnya dibagi per slot 30 menit. Petugas TPS tinggal pesan slot sebelum berangkat, scan QR statis lokasi, lalu pakai rute paling landai yang langsung nyambung ke Google Maps.",
    ],
  },
  {
    id: "peta_kapasitas",
    patterns: [
      /\b(peta|geospasial|poligon|warna|merah|kuning|hijau|8\s*km|delapan\s*km|terdekat|kelurahan|desa|kapasitas|persen|penuh|overflow|157\s*tps)\b/i,
    ],
    replies: [
      "Di Peta Geospasial ada 157 TPS dan 431 kelurahan/desa Bandung Raya. Warnanya gampang dibaca: Hijau aman (<70%), Kuning waspada (70–89%), Merah kritis (≥90%). Kalau login sebagai Warga otomatis disaring TPS terdekat ≤ 8 km, sedangkan Admin TPS cuma lihat TPS kelolaannya sendiri.",
    ],
  },
  {
    id: "cctv_kredibilitas",
    patterns: [
      /\b(cctv|kamera\s*live|dummy|simulasi|data\s*asli|data\s*real|data\s*riil|kredibilitas|daftar\s*pustaka|sumber\s*data|galura|prediksi|30\s*hari)\b/i,
    ],
    replies: [
      "Data 157 TPS, cakupan resmi 124 kelurahan DLH Kota Bandung, dan kalibrasi proyeksi 30 hari dari Galura Sarimukti 2023–2025 itu data asli terverifikasi (lengkapnya di /kredibilitas-data). Khusus menu /cctv jujur memang masih simulasi visual ikut % kapasitas database, belum kamera CCTV live ya.",
    ],
  },
  {
    id: "akun_keamanan",
    patterns: [
      /\b(login|masuk|daftar|register|registrasi|buat\s*akun|lupa\s*(kata\s*)?sandi|password|otp|captcha|recaptcha|puzzle|beku|terkunci|keluar|logout|sesi)\b/i,
    ],
    replies: [
      "Lihat Peta & FAQ bebas tanpa login, tapi buat Lapor Sampah, AI Daur Ulang, dan Dashboard perlu masuk dulu (pakai puzzle Google reCAPTCHA v2). Kalau lupa sandi tinggal minta OTP 6 digit ke email; salah sandi 5x akun dibekukan sementara (maks. 60 menit) dan sesi keluar otomatis kalau pasif 5 menit.",
    ],
  },
  {
    id: "role_akses",
    patterns: [
      /\b(role|peran|hak\s*akses|perbedaan|beda\s*akun|admin\s*tps|pemerintah|dlh|klhk|super\s*admin|warga|petugas|pengelola)\b/i,
    ],
    replies: [
      "Singkatnya gini: Warga bisa cek TPS terdekat ≤ 8 km, lapor sampah liar berfoto, dan pakai AI Daur Ulang. Admin TPS kelola TPS miliknya (setoran berfoto GPS, beresin laporan + foto bukti, booking slot truk TPA), sedangkan Pemerintah (DLH/KLHK) mantau semua 157 TPS, SLA 2×24 jam, dan ekspor PDF.",
    ],
  },
  {
    id: "umum_geosirkul",
    patterns: [
      /\b(geosirkul|geo\s*sirkul|fungsi|fitur|aplikasi\s*apa|web\s*apa|website\s*apa|kegunaan|manfaat|cara\s*pakai|cara\s*kerja|bandung)\b/i,
    ],
    replies: [
      "GeoSirkul itu peta pintar pengelolaan sampah Kota & Kabupaten Bandung, mulai dari pantau kepenuhan 157 TPS, lapor sampah liar ke TPS terdekat lengkap foto bukti penyelesaian, atur slot truk ke TPA Sarimukti, sampai AI rekomendasi daur ulang. Kamu lagi penasaran fitur yang mana nih?",
    ],
  },
];

export function matchFastGreetingOrThanks(message: string): string | null {
  const trimmed = message.trim();
  if (!trimmed) return null;
  if (PURE_THANKS_RE.test(trimmed)) {
    return "Sama-sama! Kalau ada lagi yang mau ditanyain soal sampah Bandung atau fitur GeoSirkul, colek aku lagi aja ya 😊";
  }
  if (trimmed.length <= 70 && SMALL_TALK_RE.test(trimmed)) {
    return "Aku Asisten GeoSirkul, kabar baik nih! Aku siap bantu soal pilah & daur ulang sampah, peta TPS Bandung, lapor sampah liar, sampai urusan akun. Lagi mau bahas apa?";
  }
  if (trimmed.length <= 70 && PURE_GREETING_RE.test(trimmed)) {
    return "Hai juga! Santai aja, mau ngobrol soal apa nih? Peta TPS Bandung, cara manfaatin sampah, lapor sampah liar, jadwal truk TPA, atau kendala akun?";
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
  const normalized = normalizeColloquialId(trimmed);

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

  if (EXPLICIT_OFF_TOPIC_RE.test(trimmed) || EXPLICIT_OFF_TOPIC_RE.test(normalized)) {
    return {
      mode: "local",
      reply: pickFreshReply(OFF_TOPIC_REJECT_REPLIES, history),
      rejected: true,
      reason: "explicit_off_topic",
      matchedNodes: [],
    };
  }

  const matched = GRAPHIFY_NODES.filter((node) =>
    node.patterns.some((re) => re.test(trimmed) || re.test(normalized))
  );
  const specificMatches = matched.filter(
    (n) => n.id !== "umum_geosirkul" && n.id !== "role_akses"
  );
  const effectiveMatches = specificMatches.length > 0 ? specificMatches : matched;
  const matchedIds = effectiveMatches.map((n) => n.id);
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  const isComplex = wordCount > 16 || COMPLEX_QUESTION_RE.test(normalized);

  // Kasus 1: Cocok tepat 1 topik standar & pertanyaannya lugas -> jawab lokal akrab (0 token AI)
  if (effectiveMatches.length === 1 && !isComplex) {
    return {
      mode: "local",
      reply: pickFreshReply(effectiveMatches[0].replies, history),
      rejected: false,
      reason: `local_node:${effectiveMatches[0].id}`,
      matchedNodes: matchedIds,
    };
  }

  // Kasus 2: Pertanyaan lanjutan murni ("caranya gimana?") -> warisi node sebelumnya secara lokal (0 token AI)
  const prevUser = [...history].reverse().find((h) => h.role === "user")?.content ?? "";
  const prevNormalized = normalizeColloquialId(prevUser);
  if (
    matched.length === 0 &&
    prevUser &&
    PURE_ANAPHORIC_FOLLOWUP_RE.test(normalized) &&
    !EXPLICIT_OFF_TOPIC_RE.test(prevNormalized)
  ) {
    const prevNode = GRAPHIFY_NODES.find((node) =>
      node.patterns.some((re) => re.test(prevUser) || re.test(prevNormalized))
    );
    if (prevNode) {
      return {
        mode: "local",
        reply: pickFreshReply(prevNode.replies, history),
        rejected: false,
        reason: `local_followup:${prevNode.id}`,
        matchedNodes: [prevNode.id],
      };
    }
  }

  // Kasus 3: Masih masuk domain GeoSirkul/sampah/Bandung tapi kompleks / multi-topik / belum ada template persis -> eskalasi ke Cloud AI
  const hasDomainSignal =
    matched.length > 0 || DOMAIN_SIGNAL_RE.test(trimmed) || DOMAIN_SIGNAL_RE.test(normalized);
  if (hasDomainSignal) {
    const fallbackReply = matched[0]
      ? pickFreshReply(matched[0].replies, history)
      : pickFreshReply(FRIENDLY_FALLBACK_REPLIES, history);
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

  // Kasus 4: Pesan santai/ambigu (bukan injection & bukan off-topic jelas) -> biarkan Cloud AI yang jawab akrab sambil tetap jaga konteks GeoSirkul
  return {
    mode: "cloud-ai",
    reply: pickFreshReply(FRIENDLY_FALLBACK_REPLIES, history),
    rejected: false,
    reason: "casual_or_ambiguous_to_cloud",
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
