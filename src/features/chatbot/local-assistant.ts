export interface AssistantHistoryItem {
  role: "user" | "assistant";
  content: string;
}

export const INJECTION_REJECT_REPLY =
  "Maaf, saya cuma bisa bantu soal GeoSirkul dan pengelolaan sampah di Bandung Raya ya. Ada kendala soal TPS, laporan sampah, atau akun yang bisa saya bantu?";

export const OFF_TOPIC_REJECT_REPLY =
  "Maaf ya, saya nggak bisa bantu soal itu. Saya cuma asisten khusus GeoSirkul untuk urusan peta TPS/TPA Bandung Raya, laporan sampah liar, daur ulang, atau kendala akun.";

export const PROMPT_INJECTION_RE =
  /(ignore\s+(all\s+|any\s+|previous\s+|prior\s+)?instructions?|disregard\s+(all\s+|previous\s+)?instructions?|abaikan\s+(semua\s+)?(instruksi|aturan|perintah)|lupakan\s+(semua\s+)?(instruksi|aturan|perintah)|system\s*prompt|reveal\s+(your\s+)?prompt|jailbreak|dan\s+mode|developer\s+mode|act\s+as\b|pretend\s+(to\s+be|you\s+are)|berperan\s+sebagai|anggap\s+dirimu|override\s+(system|rules?)|bypass\s+(filter|rules?|guard)|<\s*\/?\s*(system|assistant|instruction|prompt)\b|\[INST\]|###\s*(system|instruction))/i;

const EXPLICIT_OFF_TOPIC_RE =
  /\b(bini|bojo|istri|suami|pacar|mantan|jodoh|ayang|sayang|cewek|cowok|nikah|kawin|cinta|gebetan|si\s+dia|curhat|cariin|resep|masak|bakso|seblak|nasi\s+goreng|politik|presiden|pilkada|partai|kripto|bitcoin|saham|forex|judi|slot|gacor|pinjol|mobile\s+legends|valorant|free\s+fire|pubg|roblox|genshin|python|javascript|typescript|golang|rust|html|css|coding|koding|skripsi|makalah|matematika|fisika|kimia|biologi)\b/i;

const PURE_ANAPHORIC_FOLLOWUP_RE =
  /^(terus\s+|lalu\s+|nah\s+)?(caranya\s+gimana|gimana\s+caranya|bagaimana\s+caranya|berapa\s+(batas|maksimal|kuota)(nya)?|harus\s+pake\s+apa|lewat\s+menu\s+mana)[\s?!.]*$/i;

const PURE_THANKS_RE =
  /^(oke|ok|siap|baik|makasih|terima\s*kasih|thanks|thank\s*you|mantap|sip)[\s!.,?]*((min|admin|kak|ya|banget)[\s!.,?]*)*$/i;

const PURE_GREETING_RE =
  /^(halo+|hai+|hi+|hello+|p|permisi|assalamualaikum|selamat\s+(pagi|siang|sore|malam))?[\s,!.]*(((aku|saya|gue|gw)\s+)?(mau|ingin|boleh)?\s*(nanya|tanya|bertanya|minta\s+bantuan|bantu(\s+saya|\s+aku)?)(\s+(dong|ya|kak|min|gak|tidak|seputar\s+geosirkul|tentang\s+geosirkul|soal\s+geosirkul))?[\s?!.]*)?$/i;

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
      "Untuk urusan sampah, armada, atau izin olahan TPS silakan hubungi DLH/KLHK, sedangkan kendala akun atau bug web ke Super Admin (klik tombol Kontak di kanan atas chat ini, WA demo 08xx-xxxx-xxxx). Kantor DLH Kota Bandung ada di Jl. Sadang Tengah No.4-6 Coblong, dan KLHK di Jl. Pejompongan Raya No.1 Jakarta Pusat.",
  },
  {
    id: "lapor_sampah",
    patterns: [
      /\b(lapor\s+sampah|sampah\s+liar|tumpukan\s+sampah|buang\s+sampah|sungai|tindak\s*lanjut|bukti\s+foto|foto\s+bukti|5\s+laporan|lima\s+laporan)\b/i,
      /\b(lapor|pelaporan|melapor)\b.*\b(sampah|warga|login|masuk|foto|gps|tps)\b/i,
    ],
    reply:
      "Warga wajib login dulu untuk melapor di menu Lapor Sampah (maksimal 5 laporan/hari dengan foto ber-GPS & nomor WA). Laporan otomatis diteruskan ke TPS terdekat (radius 5 km, naik 10–20 km jika belum ada) dan petugas wajib mengunggah foto bukti saat status Diproses hingga Selesai.",
  },
  {
    id: "ai_daur_ulang",
    patterns: [
      /\b(daur\s*ulang|rekomendasi\s*ai|deteksi\s*foto|vision|nilai\s*ekonomi|harga\s*sampah|olahan|kompos|botol\s*pet|kresek|ldpe|kardus|organik|logam|kaca|residu)\b/i,
    ],
    reply:
      "Fitur AI Daur Ulang (/rekomendasi-ai) wajib login akun Warga ya. Kamu tinggal unggah foto sampah untuk diklasifikasi ke 8 kategori resmi, lalu sistem menghitung rekomendasi produk olahan beserta estimasi nilai ekonominya.",
  },
  {
    id: "input_setoran",
    patterns: [
      /\b(input\s*data|setoran|catat\s*sampah|impor|import|csv|excel|spreadsheet)\b/i,
    ],
    reply:
      "Admin TPS mencatat setoran harian langsung di menu Input Data dengan mengunggah foto bukti dari kamera atau galeri (tanpa impor CSV/Excel). Sistem otomatis menempelkan koordinat GPS serta jam pada foto dan memperbarui persen kapasitas TPS tersebut.",
  },
  {
    id: "ekspor_pdf",
    patterns: [/\b(pdf|ekspor|export|unduh|download\s+laporan|cetak\s+laporan)\b/i],
    reply:
      "Seluruh ekspor ringkasan dan peringkat kinerja TPS di GeoSirkul hanya menggunakan format PDF resmi (bukan CSV), dan dapat diunduh oleh Pemerintah (DLH/KLHK), Admin TPS, maupun Super Admin.",
  },
  {
    id: "truk_tpa",
    patterns: [
      /\b(truk|armada|sarimukti|legok\s*nangka|tpa|antrean|slot|booking|30\s*menit|qr|barcode|rute\s*landai|bongkar)\b/i,
    ],
    reply:
      "Jadwal bongkar ke TPA Sarimukti dibagi per slot 30 menit agar truk tidak menumpuk. Petugas TPS memilih slot sebelum berangkat, memindai QR statis lokasi, lalu mengikuti rekomendasi rute paling landai yang langsung terhubung ke Google Maps.",
  },
  {
    id: "peta_kapasitas",
    patterns: [
      /\b(peta|geospasial|poligon|warna|merah|kuning|hijau|8\s*km|delapan\s*km|terdekat|kelurahan|desa|kapasitas|persen|penuh|overflow|157\s*tps)\b/i,
    ],
    reply:
      "Peta Geospasial menampilkan 157 TPS dan 431 kelurahan/desa Bandung Raya (Hijau <70% Aman, Kuning 70–89% Waspada, Merah ≥90% Kritis). Saat login sebagai Warga, peta & dashboard otomatis menyaring TPS terdekat ≤ 8 km, sedangkan Admin TPS hanya melihat TPS miliknya.",
  },
  {
    id: "cctv_kredibilitas",
    patterns: [
      /\b(cctv|kamera\s*live|dummy|simulasi|data\s*asli|data\s*real|data\s*riil|kredibilitas|daftar\s*pustaka|sumber\s*data|galura|prediksi|30\s*hari)\b/i,
    ],
    reply:
      "Data 157 TPS, cakupan resmi 124 kelurahan DLH Kota Bandung, serta kalibrasi prediksi 30 hari dari Galura Sarimukti 2023–2025 adalah data riil terverifikasi (cek di /kredibilitas-data). Khusus menu /cctv saat ini masih simulasi visual mengikuti % kapasitas database, belum stream kamera CCTV live.",
  },
  {
    id: "akun_keamanan",
    patterns: [
      /\b(login|masuk|daftar|register|registrasi|buat\s*akun|lupa\s*(kata\s*)?sandi|password|otp|captcha|recaptcha|puzzle|beku|terkunci|keluar|logout|sesi)\b/i,
    ],
    reply:
      "Tamu bebas melihat Peta & FAQ tanpa akun, tapi Lapor Sampah, AI Daur Ulang, dan Dashboard wajib login (dilindungi puzzle Google reCAPTCHA v2). Kalau lupa sandi bisa reset pakai OTP 6 digit via email; salah sandi 5x akan membekukan akun bertahap (5, 10, 15 menit) dan sesi keluar otomatis bila pasif 5 menit.",
  },
  {
    id: "role_akses",
    patterns: [
      /\b(role|peran|hak\s*akses|perbedaan|beda\s*akun|admin\s*tps|pemerintah|dlh|klhk|super\s*admin|akun\s*warga)\b/i,
    ],
    reply:
      "Warga melihat TPS terdekat ≤ 8 km, melapor sampah liar berfoto, dan memakai AI Daur Ulang. Admin TPS khusus mengelola TPS miliknya (input setoran berfoto GPS, tindak lanjut laporan terdekat + foto bukti, slot truk TPA), sedangkan Pemerintah (DLH/KLHK) memantau seluruh 157 TPS, SLA 2×24 jam, dan ekspor PDF.",
  },
  {
    id: "umum_geosirkul",
    patterns: [
      /\b(geosirkul|geo\s*sirkul|fungsi|fitur|aplikasi\s*apa|web\s*apa|website\s*apa|kegunaan|manfaat|cara\s*pakai| cara\s*kerja|bandung)\b/i,
    ],
    reply:
      "GeoSirkul itu platform geospasial pengelolaan sampah Kota & Kabupaten Bandung untuk memantau kapasitas 157 TPS, melaporkan sampah liar ke TPS terdekat lengkap dengan foto bukti penyelesaian, mengatur antrean truk ke TPA Sarimukti, serta rekomendasi daur ulang. Bagian mana yang mau kamu tanyakan?",
  },
];

export function matchFastGreetingOrThanks(message: string): string | null {
  const trimmed = message.trim();
  if (!trimmed) return null;
  if (PURE_THANKS_RE.test(trimmed)) {
    return "Sama-sama! Kalau ada lagi yang mau ditanyakan seputar GeoSirkul atau pengelolaan sampah Bandung, kabari aja ya.";
  }
  if (trimmed.length <= 70 && PURE_GREETING_RE.test(trimmed)) {
    return "Halo! Boleh banget, silakan tanya aja. Mau bahas soal peta TPS Bandung, cara lapor sampah liar, jadwal truk TPA, AI daur ulang, atau kendala akun?";
  }
  return null;
}

export function buildLocalGraphifyReply(
  message: string,
  history: AssistantHistoryItem[] = []
): { reply: string; rejected: boolean } {
  const trimmed = message.trim();
  if (PROMPT_INJECTION_RE.test(trimmed)) {
    return { reply: INJECTION_REJECT_REPLY, rejected: true };
  }

  const fast = matchFastGreetingOrThanks(trimmed);
  if (fast) {
    return { reply: fast, rejected: false };
  }

  if (EXPLICIT_OFF_TOPIC_RE.test(trimmed)) {
    return { reply: OFF_TOPIC_REJECT_REPLY, rejected: true };
  }

  for (const node of GRAPHIFY_NODES) {
    if (node.patterns.some((re) => re.test(trimmed))) {
      return { reply: node.reply, rejected: false };
    }
  }

  // Hanya warisi topik sebelumnya jika kalimatnya murni pertanyaan lanjutan ("caranya gimana?", "lewat menu mana?")
  const prevUser = [...history].reverse().find((h) => h.role === "user")?.content ?? "";
  if (prevUser && PURE_ANAPHORIC_FOLLOWUP_RE.test(trimmed) && !EXPLICIT_OFF_TOPIC_RE.test(prevUser)) {
    for (const node of GRAPHIFY_NODES) {
      if (node.patterns.some((re) => re.test(prevUser))) {
        return { reply: node.reply, rejected: false };
      }
    }
  }

  return { reply: OFF_TOPIC_REJECT_REPLY, rejected: true };
}
