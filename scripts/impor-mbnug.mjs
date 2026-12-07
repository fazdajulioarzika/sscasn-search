// Impor data 2026 dari salinan repo https://github.com/MBNug/cpns2024-dashboard
//
//   git clone --depth 1 https://github.com/MBNug/cpns2024-dashboard ../cpns2024-dashboard
//   node scripts/impor-mbnug.mjs ../cpns2024-dashboard
//
// Pilihan:
//   --waktu "2026-12-04 15:01"   waktu data diambil (WIB); bawaan: waktu commit terakhir repo itu
//   --paksa                      tetap simpan walau datanya jauh lebih sedikit
//   --tambahan tambahan_2026.json  hasil scripts/ekspor_tambahan_2026.py (bawaan: file itu di folder
//                                 saat ini, kalau ada). Isinya pembanding 2024, tahapan SKB, unit
//                                 kerja, dan tukin. Tanpa file ini data tetap jalan tanpa fitur itu.
//
// Hasil:
//   public/data/cadangan/formasi-2026.json   formasi 2026 (sumber data utama web)
//   public/data/2026/instansi.json           ringkasan ketentuan per instansi
//
// Data 2024 dibuat terpisah dengan scripts/convert-2024.mjs.
import { createReadStream } from "node:fs";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import {
  AGENCY_FILE, BACKUP_FILE, checkAgainstPrevious, compress, parseWib, writeAll
} from "./cadangan-lib.mjs";

const REPO_URL = "https://github.com/MBNug/cpns2024-dashboard";
const INFO_FIELDS = [
  "nomor_pengumuman", "jadwal_pendaftaran", "jadwal_ringkas", "usia_ringkas", "ipk_minimal",
  "akreditasi", "syarat_bahasa", "syarat_fisik_khusus", "ikatan_dinas", "berkas_wajib",
  "berkas_khusus_jalur", "tahapan_skb", "catatan_penting"
];

const normalize = (value) => String(value ?? "").trim().toLocaleLowerCase("id").replace(/\s+/g, " ");
const text = (value) => String(value ?? "").trim() || null;
const positive = (value) => (Number(value) > 0 ? Number(value) : null);

// Pembaca CSV: mendukung tanda kutip, koma, dan baris baru di dalam sel.
// Setiap baris langsung diserahkan ke onRow, supaya file besar tidak menumpuk di memori.
async function readCsv(file, onRow) {
  let count = 0;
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
      else if (cells.length !== header.length) throw new Error(`CSV rusak di baris data ke-${count + 1}.`);
      else { count += 1; onRow(Object.fromEntries(header.map((name, i) => [name, cells[i]]))); }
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
  return count;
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

// Persyaratan yang sama dipakai ribuan kali, jadi cukup di-parse sekali per teks.
const requirementCache = new Map();
function parseRequirements(raw) {
  const key = raw || "[]";
  if (!requirementCache.has(key)) {
    requirementCache.set(key, JSON.parse(key).map((item) => ({
      nama: item.nama,
      mandatory: item.mandatory,
      jenis_formasi_id: item.jenis_formasi_id ?? null,
      jenis_formasi_nama: item.jenis_formasi_nama ?? null
    })));
  }
  return requirementCache.get(key);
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
  is_butuh_str: Number(row.is_butuh_str) === 1 ? 1 : 0,
  jobdesc: text(row.jobdesc),
  persyaratan: parseRequirements(row.persyaratan_json)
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
  const options = { folder: null, time: null, force: false, extra: "tambahan_2026.json" };
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--paksa") options.force = true;
    else if (args[i] === "--waktu") options.time = args[++i] ?? "";
    else if (args[i] === "--tambahan") options.extra = args[++i] ?? "";
    else options.folder = args[i];
  }
  return options;
}

function commitTime(folder) {
  try {
    return execFileSync("git", ["-C", folder, "log", "-1", "--format=%cI"], { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

async function main() {
  const { folder, time, force, extra } = readArguments(process.argv.slice(2));
  if (!folder) throw new Error("Pakai: node scripts/impor-mbnug.mjs <folder hasil clone repo MBNug>");
  const stamp = time !== null ? parseWib(time) : new Date(commitTime(folder));
  if (Number.isNaN(stamp.getTime())) {
    throw new Error('Waktu commit tidak terbaca. Tambahkan --waktu "2026-12-04 15:01".');
  }
  const fetchedAt = stamp.toISOString();
  const data = (name) => join(folder, "data", name);
  const readJson = async (name) => JSON.parse(await readFile(data(name), "utf8"));

  // 1. Data formasi 2026 dari portal SSCASN.
  const parsed = [];
  await readCsv(data("sscasn_2026_live.csv"), (row) => parsed.push(fromPortal(row)));
  const portal = validate(parsed, "Data formasi");

  // 1b. Data tambahan: unit kerja, tahapan SKB, dan pembanding 2024 (opsional).
  let extras = null;
  if (existsSync(extra)) {
    extras = JSON.parse(await readFile(extra, "utf8"));
  } else {
    console.warn(`Peringatan: ${extra} tidak ada, jalankan scripts/ekspor_tambahan_2026.py dulu. Lanjut tanpa pembanding 2024 dan tahapan SKB.`);
  }
  const bandingLabels = [];
  const bandingSources = [];
  const indexOf = (list, value) => {
    if (value == null) return undefined;
    const at = list.indexOf(value);
    return at >= 0 ? at : list.push(value) - 1;
  };
  if (extras) {
    for (const row of portal) {
      const more = extras.rows[row.id];
      if (!more) continue;
      row.unit = text(more.unit);
      row.skb_mode = text(more.mode);
      row.skb_tags = more.tags ?? [];
      if (more.banding) {
        const { level, label, sumber, ...numbers } = more.banding;
        row.banding = {
          ...numbers,
          l: indexOf(bandingLabels, label),
          s: indexOf(bandingSources, sumber)
        };
      }
    }
  }

  // 2. Nama instansi per kode, untuk memasangkan ringkasan ketentuan instansi.
  // File ini sangat besar (puluhan MB), jadi tidak di-parse penuh: cukup pasangan formasi_id dan instansi_id.
  const compiledText = await readFile(data("cpns_2026_verified.json"), "utf8");
  const portalById = new Map(portal.map((row) => [row.id, row]));
  const nameByCode = new Map();
  for (const [, formasiId, code] of compiledText.matchAll(/"formasi_id":\s*"([^"]+)",\s*"instansi_id":\s*"([^"]+)"/g)) {
    const match = portalById.get(formasiId);
    if (match && !nameByCode.has(code)) nameByCode.set(code, match.instansi);
  }

  // 3. Ringkasan ketentuan per instansi.
  const requirements = await readJson("persyaratan_instansi_2026.json");
  // Rekap resmi BKN: jumlah pelamar dan submit per instansi (bukan per formasi).
  const applicantFile = await readJson("bkn_pelamar_instansi_2026.json");
  const applicantByCode = new Map(applicantFile.items.map((entry) => [entry.instansi_id, entry]));
  const agencies = {};
  for (const [code, info] of Object.entries(requirements)) {
    const name = nameByCode.get(code);
    if (!name) continue;
    const applicants = applicantByCode.get(code);
    const pay = extras?.instansi?.[code];
    agencies[normalize(name)] = {
      pelamar: applicants?.pelamar ?? null,
      submit: applicants?.submit ?? null,
      tukin_min: pay?.tukinMin ?? null,
      tukin_max: pay?.tukinMax ?? null,
      tukin_sumber: pay?.tukinSumber ?? null,
      ...Object.fromEntries(INFO_FIELDS.map((field) => [field, info[field] ?? null])),
      portal_resmi: officialUrl(info.portal_resmi)
    };
  }

  const before = await checkAgainstPrevious(portal.length, force);
  await writeAll([
    [BACKUP_FILE, JSON.stringify({
      fetchedAt, source: REPO_URL, ...compress(portal), bandingLabels, bandingSources
    })],
    [AGENCY_FILE, JSON.stringify({
      fetchedAt,
      source: REPO_URL,
      applicants: {
        asOf: applicantFile.as_of_label,
        total: applicantFile.total_pelamar,
        submit: applicantFile.total_submit,
        note: applicantFile.scope_note,
        source: applicantFile.source
      },
      agencies
    })]
  ]);

  const seats = portal.reduce((total, row) => total + row.jumlah, 0);
  console.log(`Formasi 2026       : ${portal.length} formasi, ${seats} kebutuhan (sebelumnya ${before} formasi)`);
  console.log(`Instansi           : ${new Set(portal.map((row) => row.instansi)).size}`);
  console.log(`Dengan jobdesc     : ${portal.filter((row) => row.jobdesc).length}`);
  console.log(`Unit kerja         : ${portal.filter((row) => row.unit).length} formasi`);
  console.log(`Tahapan SKB        : ${portal.filter((row) => row.skb_mode).length} formasi`);
  console.log(`Pembanding 2024    : ${portal.filter((row) => row.banding).length} formasi`);
  console.log(`Pelamar per instansi: ${[...applicantByCode.keys()].length} instansi (${applicantFile.as_of_label})`);
  console.log(`Ketentuan instansi : ${Object.keys(agencies).length} instansi`);
  console.log(`Waktu data         : ${stamp.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB`);
}

main().catch((error) => {
  console.error(`Gagal: ${error.code === "ENOENT" ? `File tidak ditemukan: ${error.path}` : error.message}`);
  process.exitCode = 1;
});
