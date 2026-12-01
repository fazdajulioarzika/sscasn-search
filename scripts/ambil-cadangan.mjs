// Membuat data cadangan formasi 2026 yang dipakai saat server BKN bermasalah.
//
//   node scripts/ambil-cadangan.mjs                    ambil langsung dari BKN
//   node scripts/ambil-cadangan.mjs "spf.json"         dari file yang disimpan lewat browser
//
// Pilihan tambahan:
//   --waktu "2026-12-01 06:46"   waktu pengambilan data (WIB)
//   --paksa                      tetap simpan walau datanya jauh lebih sedikit
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE_URL = "https://api-rekrutmen.bkn.go.id/portal/api/spf";
const TARGET_YEAR = "2026";
const MIN_RATIO = 0.8; // Batas aman dibanding cadangan sebelumnya.
const OUTPUT = resolve(dirname(fileURLToPath(import.meta.url)), "../public/data/cadangan/formasi-2026.json");

function readArguments(args) {
  const options = { file: null, time: null, force: false };
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--paksa") options.force = true;
    else if (args[i] === "--waktu") options.time = args[++i] ?? "";
    else options.file = args[i];
  }
  return options;
}

async function download() {
  console.log(`Mengambil data dari ${SOURCE_URL} ...`);
  const response = await fetch(SOURCE_URL, {
    headers: { Accept: "application/json", "User-Agent": "FormasiFinder-cadangan/1.0" },
    signal: AbortSignal.timeout(180_000)
  });
  if (!response.ok) {
    throw new Error(
      `Server BKN menjawab HTTP ${response.status}. Buka alamat di atas lewat browser, ` +
      "simpan sebagai spf.json (Ctrl+S), lalu jalankan: node scripts/ambil-cadangan.mjs spf.json"
    );
  }
  return response.text();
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

// Nilai yang berulang (instansi, persyaratan, dll.) cukup disimpan sekali.
function compress(rows) {
  const keys = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const columns = keys.map(() => ({ values: [], codes: new Map() }));
  const encoded = rows.map((row) => keys.map((key, i) => {
    const value = row[key] ?? null;
    const id = JSON.stringify(value);
    const { values, codes } = columns[i];
    if (!codes.has(id)) codes.set(id, values.push(value) - 1);
    return codes.get(id);
  }));
  return { keys, values: columns.map((column) => column.values), rows: encoded };
}

async function previousCount() {
  try {
    return JSON.parse(await readFile(OUTPUT, "utf8")).rows.length;
  } catch {
    return 0;
  }
}

async function main() {
  const { file, time, force } = readArguments(process.argv.slice(2));

  let fetchedAt = file ? (await stat(file)).mtime : new Date();
  if (time !== null) {
    fetchedAt = new Date(`${time.trim().replace(" ", "T")}:00+07:00`);
    if (Number.isNaN(fetchedAt.getTime())) throw new Error('Format --waktu harus "2026-12-01 06:46".');
  }

  const rows = parseRows(file ? await readFile(file, "utf8") : await download());
  const before = await previousCount();
  if (!force && rows.length < before * MIN_RATIO) {
    throw new Error(
      `Data baru hanya ${rows.length} formasi, cadangan lama ${before}. ` +
      "Cadangan lama dipertahankan. Tambahkan --paksa jika data baru memang benar."
    );
  }

  const output = JSON.stringify({
    fetchedAt: fetchedAt.toISOString(),
    source: SOURCE_URL,
    ...compress(rows)
  });
  await mkdir(dirname(OUTPUT), { recursive: true });
  await writeFile(`${OUTPUT}.tmp`, output);
  await rename(`${OUTPUT}.tmp`, OUTPUT);

  console.log(`Formasi tersimpan : ${rows.length} (sebelumnya ${before})`);
  console.log(`Jumlah instansi   : ${new Set(rows.map((row) => row.instansi)).size}`);
  console.log(`Waktu data        : ${fetchedAt.toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB`);
  console.log(`Ukuran file       : ${(Buffer.byteLength(output) / 1e6).toFixed(2)} MB`);
  console.log(`Disimpan di       : ${OUTPUT}`);
}

main().catch((error) => {
  console.error(`Gagal: ${error.cause?.message ?? error.message}`);
  process.exitCode = 1;
});
