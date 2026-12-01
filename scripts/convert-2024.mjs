// Ubah CSV formasi CPNS 2024 menjadi JSON per instansi.
// Pakai: node scripts/convert-2024.mjs "data.csv" ["raw_cpns_2024.csv"] ["nilai_skd_2024.csv"]
// File kedua (opsional) berisi jumlah pelamar, file ketiga (opsional) berisi nilai SKD.
// Keduanya dicocokkan lewat ID formasi.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUTPUT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "data", "2024");

const REQUIRED_COLUMNS = [
  "formation_id", "agency", "admission_path", "position", "location", "num_of_formation",
  "allow_disability", "minimum_salary_idr", "maximum_salary_idr", "education_major"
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

const APPLICANTS_FILE = {
  label: "pelamar",
  idColumn: "formasi_id",
  columns: ["jumlah_ms"],
  // Nilai 0 sah (belum ada pelamar), sedangkan kosong berarti tidak diketahui.
  toValue: (get) => (get("jumlah_ms") !== "" && Number(get("jumlah_ms")) >= 0
    ? Number(get("jumlah_ms"))
    : null)
};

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

const toNumber = (value) => (Number(value) > 0 ? Number(value) : null);

const toSlug = (name) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "instansi";

async function main() {
  const input = process.argv[2];
  if (!input || !fs.existsSync(input)) {
    console.error('File CSV tidak ditemukan.\nPakai: node scripts/convert-2024.mjs "lokasi/data.csv"');
    process.exit(1);
  }

  const [applicantsInput, scoresInput] = process.argv.slice(3);
  for (const file of [applicantsInput, scoresInput]) {
    if (file && !fs.existsSync(file)) {
      console.error(`File tidak ditemukan: ${file}`);
      process.exit(1);
    }
  }
  // Dibaca sebelum folder hasil dihapus, agar kesalahan tidak merusak data lama.
  const applicants = applicantsInput
    ? await readLookup(applicantsInput, APPLICANTS_FILE)
    : new Map();
  const scores = scoresInput ? await readLookup(scoresInput, SCORE_FILE) : new Map();

  let columns = null;
  let rowCount = 0;
  let skipped = 0;
  let conflicts = 0;
  const formations = new Map();

  await readCsv(input, (cells) => {
    if (!columns) {
      const names = cells.map((name) => name.replace(/^\uFEFF/, "").trim());
      columns = Object.fromEntries(names.map((name, index) => [name, index]));
      // Nama kolom di dataset tertulis "fomation_category".
      columns.category = columns.fomation_category ?? columns.formation_category;
      const missing = REQUIRED_COLUMNS.filter((name) => columns[name] === undefined);
      if (columns.category === undefined) missing.push("formation_category");
      if (missing.length) throw new Error(`Kolom tidak ditemukan: ${missing.join(", ")}`);
      return;
    }

    rowCount++;
    const get = (name) => (cells[columns[name]] ?? "").trim();
    const id = get("formation_id");
    const agency = get("agency");
    if (!id || !agency) { skipped++; return; }

    let formation = formations.get(id);
    if (!formation) {
      formation = {
        applicants: applicants.get(id) ?? null,
        score: scores.get(id) ?? null,
        agency,
        position: get("position"),
        location: get("location"),
        category: cells[columns.category]?.trim() ?? "",
        path: get("admission_path"),
        count: Number(get("num_of_formation")) || 0,
        disability: get("allow_disability") === "1" ? 1 : 0,
        min: toNumber(get("minimum_salary_idr")),
        max: toNumber(get("maximum_salary_idr")),
        majors: new Set()
      };
      formations.set(id, formation);
    } else if (formation.count !== (Number(get("num_of_formation")) || 0)) {
      conflicts++;
    }

    const major = get("education_major");
    if (major) formation.majors.add(major);
  });

  if (formations.size === 0) throw new Error("Tidak ada data yang terbaca.");

  const matched = [...formations.values()].filter((f) => f.applicants !== null).length;
  if (applicantsInput && matched === 0) {
    throw new Error("Tidak ada ID formasi yang cocok dengan file pelamar.");
  }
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
  if (applicantsInput) {
    console.log(`Formasi ada pelamar  : ${matched} dari ${formations.size}`);
    console.log(`Total pelamar        : ${index.reduce((sum, a) => sum + (a.applicants ?? 0), 0)}`);
    if (matched < formations.size) {
      console.log(`PERINGATAN: ${formations.size - matched} formasi tidak punya data pelamar.`);
    }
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
  if (skipped) console.log(`Baris dilewati       : ${skipped} (tanpa formation_id atau instansi)`);
  if (conflicts) console.log(`PERINGATAN: ${conflicts} baris punya jumlah kebutuhan berbeda untuk formation_id yang sama. Dipakai nilai pertama.`);
  console.log(`Disimpan di          : ${OUTPUT_DIR}`);
}

main().catch((error) => {
  console.error(`Gagal: ${error.message}`);
  process.exit(1);
});
