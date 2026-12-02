// Fungsi bersama untuk skrip pembuat data 2026.
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PUBLIC_DATA = resolve(dirname(fileURLToPath(import.meta.url)), "../public/data");

export const BACKUP_FILE = resolve(PUBLIC_DATA, "cadangan/formasi-2026.json");
export const EXTRA_FILE = resolve(PUBLIC_DATA, "2026/tambahan-pengumuman.json");
export const AGENCY_FILE = resolve(PUBLIC_DATA, "2026/instansi.json");
export const SELECTION_FILE = resolve(PUBLIC_DATA, "2026/seleksi.json");

const MIN_RATIO = 0.8; // Batas aman dibanding cadangan sebelumnya.

// Waktu "2026-12-01 06:46" dibaca sebagai WIB.
export function parseWib(text) {
  const date = new Date(`${String(text).trim().replace(" ", "T")}:00+07:00`);
  if (Number.isNaN(date.getTime())) throw new Error('Format --waktu harus "2026-12-01 06:46".');
  return date;
}

// Nilai yang berulang (instansi, persyaratan, dll.) cukup disimpan sekali.
export function compress(rows) {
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

// Tolak data yang jauh lebih sedikit daripada cadangan lama.
export async function checkAgainstPrevious(count, force) {
  let before = 0;
  try {
    before = JSON.parse(await readFile(BACKUP_FILE, "utf8")).rows.length;
  } catch {
    // Belum ada cadangan.
  }
  if (!force && count < before * MIN_RATIO) {
    throw new Error(
      `Data baru hanya ${count} formasi, cadangan lama ${before}. ` +
      "Cadangan lama dipertahankan. Tambahkan --paksa jika data baru memang benar."
    );
  }
  return before;
}

// Semua file ditulis sementara dulu, baru menggantikan file lama.
export async function writeAll(files) {
  for (const [file, content] of files) {
    await mkdir(dirname(file), { recursive: true });
    await writeFile(`${file}.tmp`, content);
  }
  for (const [file] of files) await rename(`${file}.tmp`, file);
}
