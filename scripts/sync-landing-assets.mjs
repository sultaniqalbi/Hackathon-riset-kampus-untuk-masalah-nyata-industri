import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ARTIFACT_DIR =
  "/Users/macbookprom2/.gemini/antigravity/brain/7f06d18e-73af-4d9b-a6fd-39c36428e679";
const PUBLIC_IMAGES = path.resolve(process.cwd(), "public/images");

const FILES_TO_COPY = [
  {
    src: path.join(ARTIFACT_DIR, "landing_hero_bandung_1798022003808.jpg"),
    dest: path.join(PUBLIC_IMAGES, "landing-hero-bandung.jpg"),
  },
  {
    src: path.join(ARTIFACT_DIR, "landing_why_worker_1798022016503.jpg"),
    dest: path.join(PUBLIC_IMAGES, "landing-why-worker.jpg"),
  },
  {
    src: path.join(ARTIFACT_DIR, "landing_footer_bandung_1798022036514.jpg"),
    dest: path.join(PUBLIC_IMAGES, "landing-footer-bandung.jpg"),
  },
  {
    src: path.join(ARTIFACT_DIR, ".user_uploaded/media_1798023833702_602050c6.png"),
    dest: path.join(PUBLIC_IMAGES, "logo-geosirkul.png"),
  },
];

// CRC32 table for standard PNG chunk encoding
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

/**
 * Konversi logo GeoSirkul PNG menjadi varian untuk latar gelap (#1D5C53):
 * 1. Jika background luar masih putih solid, hapus background luar via BFS flood-fill (tetap menjaga putih bagian dalam ikon).
 * 2. Ubah seluruh piksel hijau tua/teal pada logo & teks "Geo" menjadi putih murni (#FFFFFF).
 * 3. Pertahankan piksel oranye ("sirkul" & kurva S) dan anti-aliasing alpha secara presisi.
 */
function convertGreenLogoToWhitePng(inputPath, outputPath) {
  const png = fs.readFileSync(inputPath);
  const sig = png.subarray(0, 8);
  if (!sig.equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    throw new Error("File logo bukan PNG valid.");
  }

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatParts = [];

  while (offset < png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.subarray(offset + 4, offset + 8).toString("ascii");
    const data = png.subarray(offset + 8, offset + 8 + length);
    offset += 12 + length;

    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === "IDAT") {
      idatParts.push(data);
    } else if (type === "IEND") {
      break;
    }
  }

  if (bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) {
    throw new Error(`Format PNG tidak didukung (bitDepth=${bitDepth}, colorType=${colorType}).`);
  }

  const srcBpp = colorType === 6 ? 4 : 3;
  const srcStride = width * srcBpp;
  const raw = zlib.inflateSync(Buffer.concat(idatParts));
  const srcPixels = Buffer.alloc(height * srcStride);

  let inPos = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[inPos++];
    const rowStart = y * srcStride;
    for (let x = 0; x < srcStride; x++) {
      const byte = raw[inPos++];
      const a = x >= srcBpp ? srcPixels[rowStart + x - srcBpp] : 0;
      const b = y > 0 ? srcPixels[rowStart - srcStride + x] : 0;
      const c = x >= srcBpp && y > 0 ? srcPixels[rowStart - srcStride + x - srcBpp] : 0;

      let val = byte;
      if (filter === 1) val = (byte + a) & 0xff;
      else if (filter === 2) val = (byte + b) & 0xff;
      else if (filter === 3) val = (byte + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) val = (byte + paethPredictor(a, b, c)) & 0xff;
      srcPixels[rowStart + x] = val;
    }
  }

  // Normalize to RGBA (4 bytes/pixel)
  const rgba = Buffer.alloc(width * height * 4);
  for (let p = 0; p < width * height; p++) {
    const si = p * srcBpp;
    const di = p * 4;
    rgba[di] = srcPixels[si];
    rgba[di + 1] = srcPixels[si + 1];
    rgba[di + 2] = srcPixels[si + 2];
    rgba[di + 3] = srcBpp === 4 ? srcPixels[si + 3] : 255;
  }

  // If corner pixel (0,0) is opaque near-white, strip outer white background via border flood-fill
  const isNearWhite = (idx) =>
    rgba[idx + 3] > 200 && rgba[idx] > 235 && rgba[idx + 1] > 235 && rgba[idx + 2] > 235;

  if (isNearWhite(0)) {
    const visited = new Uint8Array(width * height);
    const queue = new Int32Array(width * height);
    let head = 0;
    let tail = 0;

    const pushIfWhite = (x, y) => {
      const p = y * width + x;
      if (visited[p]) return;
      if (!isNearWhite(p * 4)) return;
      visited[p] = 1;
      queue[tail++] = p;
    };

    for (let x = 0; x < width; x++) {
      pushIfWhite(x, 0);
      pushIfWhite(x, height - 1);
    }
    for (let y = 0; y < height; y++) {
      pushIfWhite(0, y);
      pushIfWhite(width - 1, y);
    }

    while (head < tail) {
      const p = queue[head++];
      rgba[p * 4 + 3] = 0;
      const x = p % width;
      const y = (p - x) / width;
      if (x > 0) pushIfWhite(x - 1, y);
      if (x < width - 1) pushIfWhite(x + 1, y);
      if (y > 0) pushIfWhite(x, y - 1);
      if (y < height - 1) pushIfWhite(x, y + 1);
    }
  }

  // Convert green/teal logo pixels -> crisp pure white (#FFFFFF); preserve orange pixels
  for (let i = 0; i < rgba.length; i += 4) {
    const r = rgba[i];
    const g = rgba[i + 1];
    const b = rgba[i + 2];
    const a = rgba[i + 3];
    if (a === 0) continue;

    const isOrange = r > 150 && r - b > 65 && r > g + 15;
    if (!isOrange && g >= r - 12 && r < 160) {
      rgba[i] = 255;
      rgba[i + 1] = 255;
      rgba[i + 2] = 255;
    }
  }

  const outStride = width * 4;
  const outRaw = Buffer.alloc(height * (1 + outStride));
  for (let y = 0; y < height; y++) {
    const outRow = y * (1 + outStride);
    outRaw[outRow] = 0;
    rgba.copy(outRaw, outRow + 1, y * outStride, (y + 1) * outStride);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(outRaw, { level: 9 });
  const outPng = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", compressed),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);

  fs.writeFileSync(outputPath, outPng);
  console.log(`✔ Generated transparent white-variant logo: ${outputPath} (${width}x${height} RGBA)`);
}

fs.mkdirSync(PUBLIC_IMAGES, { recursive: true });

for (const item of FILES_TO_COPY) {
  if (!fs.existsSync(item.src)) {
    throw new Error(`Sumber gambar tidak ditemukan: ${item.src}`);
  }
  fs.copyFileSync(item.src, item.dest);
  console.log(`✔ Copied ${path.basename(item.dest)}`);
}

convertGreenLogoToWhitePng(
  path.join(PUBLIC_IMAGES, "logo-geosirkul.png"),
  path.join(PUBLIC_IMAGES, "logo-geosirkul-white.png")
);

console.log("\nSelesai! Semua 5 aset gambar Landing Page siap di public/images/.");
