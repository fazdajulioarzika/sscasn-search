// Impor data 2026 dari salinan repo https://github.com/MBNug/cpns2024-dashboard
//
//   git clone --depth 1 https://github.com/MBNug/cpns2024-dashboard ../cpns2024-dashboard
//   node scripts/impor-mbnug.mjs ../cpns2024-dashboard --waktu "2026-12-01 06:49"
//
// --waktu  waktu data diambil (WIB), wajib diisi agar tanggal di web tidak menyesatkan
// --paksa  tetap simpan walau datanya jauh lebih sedikit
//
// Hasil:
//   public/data/cadangan/formasi-2026.json     cadangan data portal
//   public/data/2026/tambahan-pengumuman.json  formasi instansi yang belum ada di data portal
//   public/data/2026/instansi.json             ringkasan ketentuan per instansi
import { createReadStream } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import {
  AGENCY_FILE, BACKUP_FILE, EXTRA_FILE, checkAgainstPrevious, compress, parseWib, writeAll
} from "./cadangan-lib.mjs";

const REPO_URL = "https://github.com/MBNug/cpns2024-dashboard";
const EVENT = "Seleksi CASN Nasional 2026";
const INFO_FIELDS = [
  "nomor_pengumuman", "jadwal_pendaftaran", "jadwal_ringkas", "usia_ringkas", "ipk_minimal",
  "akreditasi", "syarat_bahasa", "syarat_fisik_khusus", "ikatan_dinas", "berkas_wajib",
  "berkas_khusus_jalur", "tahapan_skb", "catatan_penting"
];

const normalize = (value) => String(value ?? "").trim().toLocaleLowerCase("id").replace(/\s+/g, " ");
const text = (value) => String(value ?? "").trim() || null;
const positive = (value) => (Number(value) > 0 ? Number(value) : null);

// Pembaca CSV: mendukung tanda kutip, koma, dan baris baru di dalam sel.
async function readCsv(file) {
  const rows = [];
  let header = null;
  let cells = [];
  let field = "";
  let quoted = false;
  let closedQuote = false;

  const endRow = () => {
    cells.push(field);
    field = "";
    if (cells.length > 1 || cells[0] !== "") {
      if (!header) header = cells.map((name) => name.replace(/^﻿/, "").trim());
      else if (cells.length !== header.length) throw new Error(`CSV rusak di baris data ke-${rows.length + 1}.`);
      else rows.push(Object.fromEntries(header.map((name, i) => [name, cells[i]])));
    }
    cells = [];
  };

  for await (const chunk of createReadStream(file, { encoding: "utf8" })) {
    for (const char of chunk) {
      if (quoted) {
        if (char === '"') { quoted = false; closedQuote = true; }
        else field += char;
        continue;
      }
      if (char === '"') {
        if (closedQuote) { field += '"'; quoted = true; }
        else if (field === "") quoted = true;
        else field += char;
        closedQuote = false;
        continue;
      }
      closedQuote = false;
      if (char === ",") { cells.push(field); field = ""; }
      else if (char === "\n") endRow();
      else if (char !== "\r") field += char;
    }
  }
  if (quoted) throw new Error("CSV terpotong: tanda kutip tidak ditutup.");
  if (field !== "" || cells.length > 0) endRow();
  return rows;
}

// Tolak data tanpa isian pokok atau dengan ID dobel.
function validate(rows, label) {
  if (rows.length === 0) throw new Error(`${label}: tidak ada data.`);
  const ids = new Set();
  for (const row of rows) {
    if (!row.id || !row.instansi || !row.nama_jabatan || !row.jumlah) {
      throw new Error(`${label}: ada formasi tanpa ID, instansi, jabatan, atau jumlah (${row.id ?? "?"}).`);
    }
    if (ids.has(row.id)) throw new Error(`${label}: ID formasi dobel (${row.id}).`);
    ids.add(row.id);
  }
  return rows;
}

const fromPortal = (row) => ({
  id: text(row.id),
  nama_event: text(row.nama_event),
  instansi: text(row.instansi),
  jenis_pengadaan: text(row.jenis_pengadaan),
  jenis_formasi: text(row.jenis_formasi),
  nama_jabatan: text(row.nama_jabatan),
  nama_pendidikan: text(row.nama_pendidikan),
  lokasi_formasi: text(row.lokasi_formasi),
  jumlah: positive(row.jumlah),
  usia_min: positive(row.usia_min),
  usia_max: positive(row.usia_max),
  penghasilan_min: positive(row.penghasilan_min),
  penghasilan_max: positive(row.penghasilan_max),
  jobdesc: text(row.jobdesc),
  persyaratan: JSON.parse(row.persyaratan_json || "[]")
});

// Usia sengaja tidak diambil: di repo sumbernya diisi angka bawaan, bukan dari dokumen.
const fromAnnouncement = (row) => ({
  id: text(row.formasi_id),
  nama_event: EVENT,
  instansi: text(row.instansi_nm),
  jenis_pengadaan: "CPNS",
  jenis_formasi: text(row.jenis_formasi),
  nama_jabatan: text(row.jabatan_nm),
  nama_pendidikan: text(row.pendidikan_nm),
  lokasi_formasi: text(row.lokasi_nm),
  jumlah: positive(row.jumlah_formasi),
  penghasilan_min: positive(row.gaji_min),
  penghasilan_max: positive(row.gaji_max),
  jobdesc: text(row.jobdesc),
  persyaratan: [],
  sumber_pengumuman: text(row.sumber_dokumen)
});

// Hanya tautan HTTPS ke situs pemerintah yang ditampilkan.
function officialUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.endsWith(".go.id") ? url.href : null;
  } catch {
    return null;
  }
}

function readArguments(args) {
  const options = { folder: null, time: null, force: false };
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--paksa") options.force = true;
    else if (args[i] === "--waktu") options.time = args[++i] ?? "";
    else options.folder = args[i];
  }
  return options;
}

async function main() {
  const { folder, time, force } = readArguments(process.argv.slice(2));
  if (!folder || time === null) {
    throw new Error('Pakai: node scripts/impor-mbnug.mjs <folder repo> --waktu "2026-12-01 06:49"');
  }
  const fetchedAt = parseWib(time).toISOString();
  const data = (name) => join(folder, "data", name);
  const readJson = async (name) => JSON.parse(await readFile(data(name), "utf8"));

  // 1. Data portal.
  const portal = validate((await readCsv(data("sscasn_2026_live.csv"))).map(fromPortal), "Data portal");

  // 2. Formasi dari pengumuman, hanya untuk instansi yang belum ada di data portal.
  const compiled = await readJson("cpns_2026_verified.json");
  const portalById = new Map(portal.map((row) => [row.id, row]));
  // Nama instansi bisa berbeda antar file, jadi dipasangkan lewat ID formasi dan kode instansi.
  const nameByCode = new Map();
  for (const row of compiled) {
    const match = portalById.get(row.formasi_id);
    if (match) nameByCode.set(row.instansi_id, match.instansi);
  }
  const portalNames = new Set(portal.map((row) => normalize(row.instansi)));
  const outside = compiled.filter((row) => !portalById.has(row.formasi_id));
  const added = outside.filter(
    (row) => !nameByCode.has(row.instansi_id) && !portalNames.has(normalize(row.instansi_nm))
  );
  const extra = added.length ? validate(added.map(fromAnnouncement), "Data pengumuman") : [];
  added.forEach((row) => nameByCode.set(row.instansi_id, row.instansi_nm));

  // 3. Ringkasan ketentuan per instansi.
  const requirements = await readJson("persyaratan_instansi_2026.json");
  const agencies = {};
  for (const [code, info] of Object.entries(requirements)) {
    const name = nameByCode.get(code);
    if (!name) continue;
    agencies[normalize(name)] = {
      ...Object.fromEntries(INFO_FIELDS.map((field) => [field, info[field] ?? null])),
      portal_resmi: officialUrl(info.portal_resmi)
    };
  }

  const before = await checkAgainstPrevious(portal.length, force);
  await writeAll([
    [BACKUP_FILE, JSON.stringify({ fetchedAt, source: REPO_URL, ...compress(portal) })],
    [EXTRA_FILE, JSON.stringify({ fetchedAt, source: REPO_URL, ...compress(extra) })],
    [AGENCY_FILE, JSON.stringify({ fetchedAt, source: REPO_URL, agencies })]
  ]);

  const seats = (rows) => rows.reduce((total, row) => total + row.jumlah, 0);
  console.log(`Data portal        : ${portal.length} formasi, ${seats(portal)} kebutuhan (sebelumnya ${before} formasi)`);
  console.log(`Dari pengumuman    : ${extra.length} formasi, ${seats(extra)} kebutuhan`);
  console.log(`Dilewati (dobel)   : ${outside.length - added.length} formasi`);
  console.log(`Ketentuan instansi : ${Object.keys(agencies).length} instansi`);
}

main().catch((error) => {
  console.error(`Gagal: ${error.code === "ENOENT" ? `File tidak ditemukan: ${error.path}` : error.message}`);
  process.exitCode = 1;
});
