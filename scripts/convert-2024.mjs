// Ubah data formasi CPNS 2024 dari repo MBNug menjadi JSON per instansi.
//
//   node scripts/convert-2024.mjs ../cpns2024-dashboard/data/raw_cpns_2024.csv [nilai_skd_2024.csv]
//
// File pertama berisi formasi dan jumlah pelamar (kolom jumlah_ms). File kedua (opsional) berisi nilai
// SKD dan SKB, dibuat dengan: python3 scripts/ekspor_nilai_skd.py ../cpns2024-dashboard nilai_skd_2024.csv
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUTPUT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "data", "2024");

const REQUIRED_COLUMNS = [
  "formasi_id", "ins_nm", "jp_nama", "formasi_nm", "jabatan_nm", "lokasi_nm", "pendidikan_nm",
  "jumlah_formasi", "jumlah_ms", "gaji_min", "gaji_max"
];

// Pembaca CSV bertahap: mendukung tanda kutip, koma, dan baris baru di dalam sel.
async function readCsv(file, onRow) {
  let row = [];
  let field = "";
  let quoted = false;
  let closedQuote = false;

  const endRow = () => {
    row.push(field);
    if (row.length > 1 || row[0] !== "") onRow(row);
    row = [];
    field = "";
  };

  for await (const chunk of fs.createReadStream(file, { encoding: "utf8" })) {
    for (const char of chunk) {
      if (quoted) {
        if (char === '"') {
          quoted = false;
          closedQuote = true;
        } else field += char;
        continue;
      }
      if (char === '"') {
        // Dua tanda kutip berurutan berarti satu tanda kutip di dalam sel.
        if (closedQuote) { field += '"'; quoted = true; }
        else if (field === "") quoted = true;
        else field += char;
        closedQuote = false;
        continue;
      }
      closedQuote = false;
      if (char === ",") { row.push(field); field = ""; }
      else if (char === "\n") endRow();
      else if (char !== "\r") field += char;
    }
  }
  if (field !== "" || row.length > 0) endRow();
}

// Baca CSV tambahan menjadi Map berdasarkan ID formasi.
// toValue menerima fungsi get(namaKolom) dan mengembalikan null jika barisnya dilewati.
async function readLookup(file, { label, idColumn, columns: required, toValue }) {
  const result = new Map();
  let columns = null;

  await readCsv(file, (cells) => {
    if (!columns) {
      const names = cells.map((name) => name.replace(/^\uFEFF/, "").trim());
      columns = Object.fromEntries(names.map((name, index) => [name, index]));
      const missing = [idColumn, ...required].filter((name) => columns[name] === undefined);
      if (missing.length) {
        throw new Error(`File ${label} tidak punya kolom: ${missing.join(", ")}`);
      }
      return;
    }

    const get = (name) => (cells[columns[name]] ?? "").trim();
    const id = get(idColumn);
    const value = id ? toValue(get) : null;
    if (value !== null) result.set(id, value);
  });

  return result;
}

// Urutan kolom ini harus sama dengan decodeScore di src/utils/archive.js.
const SCORE_COLUMNS = [
  "peserta_skb", "lulus", "skd_terendah_masuk_skb", "skd_median_peserta_skb",
  "skd_tertinggi_peserta_skb", "skd_terendah_lulus", "skd_median_lulus",
  "nilai_akhir_terendah_lulus"
];
// Kolom opsional: file nilai versi lama belum memilikinya.
const EXTRA_SCORE_COLUMNS = [
  "skd_tertinggi_lulus", "skb_terendah_lulus", "skb_median_lulus", "skb_tertinggi_lulus"
];

const SCORE_FILE = {
  label: "nilai SKD",
  idColumn: "formation_id",
  columns: SCORE_COLUMNS,
  toValue: (get) => {
    // Kolom kosong (misalnya belum ada yang lulus) disimpan sebagai null.
    const read = (name) => (get(name) === "" ? null : Number(get(name)));
    const values = SCORE_COLUMNS.map(read);
    const extra = EXTRA_SCORE_COLUMNS.map(read);
    if (extra.some((value) => value !== null)) values.push(...extra);
    return values[2] > 0 ? values : null;
  }
};

// Jenis formasi sebenarnya (disabilitas, lulusan terbaik, dll.) hanya ada di file nilai.
const CATEGORY_FILE = {
  label: "nilai SKD",
  idColumn: "formation_id",
  columns: ["jenis_formasi"],
  toValue: (get) => get("jenis_formasi") || null
};

const toNumber = (value) => (Number(value) > 0 ? Number(value) : null);

const toSlug = (name) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "instansi";

async function main() {
  const input = process.argv[2];
  if (!input || !fs.existsSync(input)) {
    console.error('File CSV tidak ditemukan.\nPakai: node scripts/convert-2024.mjs "../cpns2024-dashboard/data/raw_cpns_2024.csv" ["nilai_skd_2024.csv"]');
    process.exit(1);
  }

  const scoresInput = process.argv[3];
  if (scoresInput && !fs.existsSync(scoresInput)) {
    console.error(`File tidak ditemukan: ${scoresInput}`);
    process.exit(1);
  }
  // Dibaca sebelum folder hasil dihapus, agar kesalahan tidak merusak data lama.
  const scores = scoresInput ? await readLookup(scoresInput, SCORE_FILE) : new Map();
  const categories = scoresInput ? await readLookup(scoresInput, CATEGORY_FILE) : new Map();

  let columns = null;
  let rowCount = 0;
  let skipped = 0;
  let duplicates = 0;
  const formations = new Map();

  await readCsv(input, (cells) => {
    if (!columns) {
      const names = cells.map((name) => name.replace(/^\uFEFF/, "").trim());
      columns = Object.fromEntries(names.map((name, index) => [name, index]));
      const missing = REQUIRED_COLUMNS.filter((name) => columns[name] === undefined);
      if (missing.length) throw new Error(`Kolom tidak ditemukan: ${missing.join(", ")}. Pakai raw_cpns_2024.csv dari repo MBNug.`);
      return;
    }

    rowCount++;
    const get = (name) => (cells[columns[name]] ?? "").trim();
    const id = get("formasi_id");
    const agency = get("ins_nm");
    if (!id || !agency) { skipped++; return; }
    if (formations.has(id)) { duplicates++; return; }

    // Nilai 0 sah (belum ada pelamar), sedangkan kosong berarti tidak diketahui.
    const applicants = get("jumlah_ms") !== "" && Number(get("jumlah_ms")) >= 0 ? Number(get("jumlah_ms")) : null;
    const category = categories.get(id) ?? (get("formasi_nm") || "UMUM");

    formations.set(id, {
      applicants,
      score: scores.get(id) ?? null,
      agency,
      position: get("jabatan_nm"),
      location: get("lokasi_nm"),
      category,
      path: get("jp_nama"),
      count: Number(get("jumlah_formasi")) || 0,
      // Penanda "terbuka untuk disabilitas" tidak ada di data ini.
      disability: 0,
      min: toNumber(get("gaji_min")),
      max: toNumber(get("gaji_max")),
      // Kualifikasi dipisah " / " (garis miring tanpa spasi adalah bagian dari nama).
      majors: new Set(get("pendidikan_nm").split(" / ").map((major) => major.trim()).filter(Boolean))
    });
  });

  if (formations.size === 0) throw new Error("Tidak ada data yang terbaca.");

  const matched = [...formations.values()].filter((f) => f.applicants !== null).length;
  const scored = [...formations.values()].filter((f) => f.score !== null).length;
  if (scoresInput && scored === 0) {
    throw new Error("Tidak ada ID formasi yang cocok dengan file nilai SKD.");
  }

  const agencies = new Map();
  for (const formation of formations.values()) {
    if (!agencies.has(formation.agency)) agencies.set(formation.agency, []);
    agencies.get(formation.agency).push(formation);
  }

  fs.rmSync(OUTPUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const index = [];
  const usedSlugs = new Set(["index", "positions"]);
  // Daftar jabatan per instansi, untuk tombol Bandingkan di formasi 2026.
  const positions = [];
  let totalBytes = 0;
  let largest = { bytes: 0, file: "" };

  const write = (file, data) => {
    const text = JSON.stringify(data);
    fs.writeFileSync(path.join(OUTPUT_DIR, file), text);
    const bytes = Buffer.byteLength(text);
    totalBytes += bytes;
    if (bytes > largest.bytes) largest = { bytes, file };
  };

  for (const name of [...agencies.keys()].sort((a, b) => a.localeCompare(b, "id"))) {
    const list = agencies.get(name);
    let slug = toSlug(name);
    for (let i = 2; usedSlugs.has(slug); i++) slug = `${toSlug(name)}-${i}`;
    usedSlugs.add(slug);

    // Nama jurusan disimpan sekali, lalu dirujuk dengan nomor agar file kecil.
    const majorIds = new Map();
    const idOf = (major) => {
      if (!majorIds.has(major)) majorIds.set(major, majorIds.size);
      return majorIds.get(major);
    };
    const rows = list.map((f) => [
      f.position, f.location, f.category, f.path, f.count,
      f.disability, f.min, f.max, [...f.majors].map(idOf), f.applicants, f.score
    ]);

    write(`${slug}.json`, { agency: name, majors: [...majorIds.keys()], rows });
    positions.push([name, [...new Set(list.map((f) => f.position))]]);
    index.push({
      name,
      file: `${slug}.json`,
      formations: list.length,
      total: list.reduce((sum, f) => sum + f.count, 0),
      applicants: list.some((f) => f.applicants !== null)
        ? list.reduce((sum, f) => sum + (f.applicants ?? 0), 0)
        : null,
      scored: list.filter((f) => f.score !== null).length
    });
  }

  write("index.json", { agencies: index });
  write("positions.json", { agencies: positions });

  const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  console.log(`Baris CSV dibaca     : ${rowCount}`);
  console.log(`Formasi unik         : ${formations.size}`);
  console.log(`Total kebutuhan      : ${index.reduce((sum, a) => sum + a.total, 0)}`);
  console.log(`Instansi             : ${index.length}`);
  console.log(`Formasi ada pelamar  : ${matched} dari ${formations.size}`);
  console.log(`Total pelamar        : ${index.reduce((sum, a) => sum + (a.applicants ?? 0), 0)}`);
  if (matched < formations.size) {
    console.log(`PERINGATAN: ${formations.size - matched} formasi tidak punya data pelamar.`);
  }
  if (scoresInput) {
    console.log(`Formasi ada nilai SKD: ${scored} dari ${formations.size}`);
    const withSkb = [...formations.values()].filter((f) => f.score?.length > SCORE_COLUMNS.length).length;
    console.log(withSkb
      ? `Formasi ada nilai SKB: ${withSkb}`
      : "Nilai SKB tidak ada di file nilai. Buat ulang dengan ekspor_nilai_skd.py versi baru.");
  }
  console.log(`Ukuran hasil         : ${mb(totalBytes)}`);
  console.log(`File terbesar        : ${largest.file} (${mb(largest.bytes)})`);
  if (skipped) console.log(`Baris dilewati       : ${skipped} (tanpa formasi_id atau instansi)`);
  if (duplicates) console.log(`PERINGATAN: ${duplicates} baris punya formasi_id dobel. Dipakai baris pertama.`);
  console.log(`Disimpan di          : ${OUTPUT_DIR}`);
}

main().catch((error) => {
  console.error(`Gagal: ${error.message}`);
  process.exit(1);
});
