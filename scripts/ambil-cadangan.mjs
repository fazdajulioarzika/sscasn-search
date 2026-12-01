// Membuat data cadangan formasi 2026 yang dipakai saat server BKN bermasalah.
//
//   node scripts/ambil-cadangan.mjs                    ambil langsung dari BKN
//   node scripts/ambil-cadangan.mjs "spf.json"         dari file yang disimpan lewat browser
//
// Pilihan tambahan:
//   --waktu "2026-12-01 06:46"   waktu pengambilan data (WIB)
//   --paksa                      tetap simpan walau datanya jauh lebih sedikit
import { readFile, stat } from "node:fs/promises";
import { BACKUP_FILE, checkAgainstPrevious, compress, parseWib, writeAll } from "./cadangan-lib.mjs";

const SOURCE_URL = "https://api-rekrutmen.bkn.go.id/portal/api/spf";
const EVENT_URL = "https://api-rekrutmen.bkn.go.id/portal/api/event";
const TARGET_YEAR = "2026";

function readArguments(args) {
  const options = { file: null, time: null, force: false };
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--paksa") options.force = true;
    else if (args[i] === "--waktu") options.time = args[++i] ?? "";
    else options.file = args[i];
  }
  return options;
}

async function getJson(url) {
  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "FormasiFinder-cadangan/1.0" },
    signal: AbortSignal.timeout(180_000)
  });
  if (!response.ok) {
    throw new Error(
      `Server BKN menjawab HTTP ${response.status} untuk ${url}. Buka alamat itu lewat browser, ` +
      "simpan sebagai spf.json (Ctrl+S), lalu jalankan: node scripts/ambil-cadangan.mjs spf.json"
    );
  }
  return response.json();
}

// Alur baru BKN: daftar event, lalu formasi per event target.
async function download() {
  console.log(`Mengambil daftar event dari ${EVENT_URL} ...`);
  const events = await getJson(EVENT_URL);
  const targets = (events?.data ?? []).filter((event) => event?.event_id && isTargetEvent(event));
  if (targets.length === 0) throw new Error(`Event CASN Nasional ${TARGET_YEAR} tidak ditemukan.`);
  const data = [];
  for (const event of targets) {
    console.log(`Mengambil formasi: ${event.nama_event} ...`);
    const part = await getJson(`${SOURCE_URL}/${encodeURIComponent(event.event_id)}`);
    if (String(part?.error) !== "false" || !Array.isArray(part?.data)) {
      throw new Error(`Format data tidak sesuai. Pesan server: ${part?.message ?? "tidak ada"}`);
    }
    data.push(...part.data);
  }
  return JSON.stringify({ error: false, data });
}

// Aturan sama dengan src/utils/event.js.
function isTargetEvent(row) {
  const name = String(row.nama_event ?? "").toLowerCase().replace(/\s+/g, " ");
  const years = name.match(/20\d{2}/g) ?? [];
  return name.includes("casn nasional") && years.every((year) => year === TARGET_YEAR);
}

function parseRows(text) {
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error("Isinya bukan JSON. Kemungkinan yang tersimpan halaman error.");
  }
  if (String(json?.error) !== "false" || !Array.isArray(json?.data)) {
    throw new Error(`Format data tidak sesuai. Pesan server: ${json?.message ?? "tidak ada"}`);
  }
  const rows = json.data.filter((row) => row?.instansi && row?.nama_jabatan && isTargetEvent(row));
  if (rows.length === 0) throw new Error(`Tidak ada formasi CASN Nasional ${TARGET_YEAR} di data ini.`);
  return rows;
}

async function main() {
  const { file, time, force } = readArguments(process.argv.slice(2));

  let fetchedAt = file ? (await stat(file)).mtime : new Date();
  if (time !== null) fetchedAt = parseWib(time);

  const rows = parseRows(file ? await readFile(file, "utf8") : await download());
  const before = await checkAgainstPrevious(rows.length, force);

  const output = JSON.stringify({
    fetchedAt: fetchedAt.toISOString(),
    source: SOURCE_URL,
    ...compress(rows)
  });
  await writeAll([[BACKUP_FILE, output]]);

  console.log(`Formasi tersimpan : ${rows.length} (sebelumnya ${before})`);
  console.log(`Jumlah instansi   : ${new Set(rows.map((row) => row.instansi)).size}`);
  console.log(`Waktu data        : ${fetchedAt.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB`);
  console.log(`Ukuran file       : ${(Buffer.byteLength(output) / 1e6).toFixed(2)} MB`);
  console.log(`Disimpan di       : ${BACKUP_FILE}`);
}

main().catch((error) => {
  console.error(`Gagal: ${error.cause?.message ?? error.message}`);
  process.exitCode = 1;
});
