// Mengimpor snapshot komunitas khaaalila/formasi-cpns-2026 menjadi data web ini.
//
//   git clone --depth 1 https://github.com/khaaalila/formasi-cpns-2026 ../formasi-cpns-2026
//   node scripts/impor-komunitas.mjs ../formasi-cpns-2026
//
// Pilihan:
//   --waktu "2026-12-02 08:27"   waktu data diambil (WIB); bawaan: waktu commit terakhir repo itu
//   --paksa                      tetap simpan walau jumlah formasi jauh lebih sedikit
//
// Hasil:
//   public/data/cadangan/formasi-2026.json   snapshot formasi (sumber data utama web)
//   public/data/2026/seleksi.json            ringkasan tahapan seleksi per instansi dan jabatan
//
// Catatan: skrip ini MENJALANKAN docs/selection.mjs dari repo itu untuk membacanya. Berkas itu
// hanya berisi data dan fungsi murni. Baca isinya dulu bila Anda memakai versi yang lebih baru.
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  BACKUP_FILE, SELECTION_FILE, checkAgainstPrevious, compress, parseWib, writeAll
} from "./cadangan-lib.mjs";

const EVENT_NAME = "Seleksi CASN Nasional 2026";
const REPO_URL = "https://github.com/khaaalila/formasi-cpns-2026";
const REQUIRED = ["id", "instansi", "nama_jabatan", "lokasi_formasi", "jenis_pengadaan", "jenis_formasi", "jumlah"];

function readArguments(args) {
  const options = { folder: null, time: null, force: false };
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--paksa") options.force = true;
    else if (args[i] === "--waktu") options.time = args[++i] ?? "";
    else options.folder = args[i];
  }
  if (!options.folder) throw new Error("Tulis folder hasil clone repo, misalnya: node scripts/impor-komunitas.mjs ../formasi-cpns-2026");
  return options;
}

function gitInfo(folder) {
  const run = (...args) => {
    try { return execFileSync("git", ["-C", folder, ...args], { encoding: "utf8" }).trim(); } catch { return ""; }
  };
  return { commit: run("rev-parse", "--short", "HEAD"), time: run("log", "-1", "--format=%cI") };
}

// Jobdesc tidak ada di snapshot komunitas, jadi dibawa dari cadangan lama bila ada.
async function readOldJobdesc() {
  try {
    const old = JSON.parse(await readFile(BACKUP_FILE, "utf8"));
    const idIndex = old.keys.indexOf("id");
    const jobIndex = old.keys.indexOf("jobdesc");
    if (idIndex < 0 || jobIndex < 0) return new Map();
    return new Map(old.rows.map((codes) => [old.values[idIndex][codes[idIndex]], old.values[jobIndex][codes[jobIndex]]]));
  } catch {
    return new Map();
  }
}

function checkRows(rows) {
  if (!Array.isArray(rows) || rows.length === 0) throw new Error("docs/formasi.json tidak berisi daftar formasi.");
  const ids = new Set();
  rows.forEach((row, index) => {
    for (const key of REQUIRED) {
      if (row?.[key] === undefined || row[key] === null || row[key] === "") {
        if (key === "jumlah" || key === "id" || key === "instansi" || key === "nama_jabatan") {
          throw new Error(`Baris ${index + 1} tidak punya "${key}". File mungkin terpotong.`);
        }
      }
    }
    if (ids.has(row.id)) throw new Error(`ID dobel: ${row.id}`);
    ids.add(row.id);
  });
}

// Ubah selection.mjs menjadi JSON statis supaya web tidak menjalankan kode pihak ketiga.
async function buildSelection(folder, rows, git) {
  const { selectionFor, matchesSelectionStages, nationalSelectionSource } =
    await import(pathToFileURL(resolve(folder, "docs/selection.mjs")).href);

  const toEntry = (selection) => selection && {
    description: selection.description,
    source: selection.source,
    copy: Boolean(selection.copy),
    extraSource: selection.extraSource ?? null,
    needsReview: Boolean(selection.needsReview)
  };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  const agencies = {};
  const overrides = {};
  const instansi = [...new Set(rows.map((row) => row.instansi))];

  for (const name of instansi) {
    const base = { jenis_pengadaan: "CPNS", instansi: name };
    const entry = toEntry(selectionFor({ ...base, nama_jabatan: "-" }));
    agencies[name] = entry && {
      ...entry,
      catOnly: matchesSelectionStages(base, "catOnly"),
      additionalTests: matchesSelectionStages(base, "additionalTests")
    };
  }

  // Jabatan tertentu punya keterangan khusus yang berbeda dari bawaan instansi.
  for (const row of rows) {
    const entry = toEntry(selectionFor(row));
    const base = agencies[row.instansi];
    if (!entry || !base) continue;
    const { description, source, copy, extraSource, needsReview } = base;
    if (!same(entry, { description, source, copy, extraSource, needsReview })) {
      overrides[`${row.instansi}|${row.nama_jabatan.toUpperCase()}`] = entry;
    }
  }

  return {
    sumber: { repo: REPO_URL, commit: git.commit, catatan: "Ringkasan pihak ketiga, belum diverifikasi penuh." },
    nasional: nationalSelectionSource,
    agencies,
    overrides
  };
}

async function main() {
  const { folder, time, force } = readArguments(process.argv.slice(2));
  const snapshot = JSON.parse(await readFile(resolve(folder, "docs/formasi.json"), "utf8"));
  const source = snapshot.rows;
  checkRows(source);

  const git = gitInfo(folder);
  let fetchedAt = new Date(git.time || `${snapshot.date}T00:00:00+07:00`);
  if (time !== null) fetchedAt = parseWib(time);
  if (Number.isNaN(fetchedAt.getTime())) throw new Error('Waktu tidak terbaca. Tambahkan --waktu "2026-12-02 08:27".');

  const jobdesc = await readOldJobdesc();
  const rows = source.map((row) => ({
    id: row.id,
    nama_event: EVENT_NAME,
    instansi: row.instansi,
    jenis_pengadaan: row.jenis_pengadaan,
    jenis_formasi: row.jenis_formasi,
    nama_jabatan: row.nama_jabatan,
    nama_pendidikan: row.nama_pendidikan ?? "",
    lokasi_formasi: row.lokasi_formasi,
    jumlah: row.jumlah,
    usia_min: row.usia_min ?? null,
    usia_max: row.usia_max ?? null,
    penghasilan_min: row.penghasilan_min ?? null,
    penghasilan_max: row.penghasilan_max ?? null,
    jobdesc: jobdesc.get(row.id) ?? null,
    persyaratan: row.persyaratan ?? []
  }));

  const before = await checkAgainstPrevious(rows.length, force);
  const selection = await buildSelection(folder, rows, git);

  const backup = JSON.stringify({
    fetchedAt: fetchedAt.toISOString(),
    source: `${REPO_URL}@${git.commit || "?"}`,
    ...compress(rows)
  });
  await writeAll([[BACKUP_FILE, backup], [SELECTION_FILE, JSON.stringify(selection)]]);

  const quota = rows.reduce((sum, row) => sum + Number(row.jumlah || 0), 0);
  console.log(`Formasi tersimpan : ${rows.length} (sebelumnya ${before})`);
  console.log(`Instansi          : ${instansi(rows)}   Kebutuhan: ${quota}`);
  console.log(`Dengan jobdesc    : ${rows.filter((row) => row.jobdesc).length}`);
  console.log(`Ringkasan seleksi : ${Object.values(selection.agencies).filter(Boolean).length} instansi, ${Object.keys(selection.overrides).length} jabatan khusus`);
  console.log(`Waktu data        : ${fetchedAt.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB (commit ${git.commit || "?"})`);
}

const instansi = (rows) => new Set(rows.map((row) => row.instansi)).size;

main().catch((error) => {
  console.error(`\nGagal: ${error.message}`);
  process.exit(1);
});
