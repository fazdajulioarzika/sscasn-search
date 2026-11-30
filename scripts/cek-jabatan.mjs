// Pakai: node scripts/cek-jabatan.mjs "PERENCANA AHLI PERTAMA"
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "data", "2024");
const normalize = (text) => String(text ?? "").trim().replace(/\s+/g, " ").toUpperCase();
const target = normalize(process.argv[2]);

if (!target) {
  console.error('Isi nama jabatan, contoh: node scripts/cek-jabatan.mjs "PERENCANA AHLI PERTAMA"');
  process.exit(1);
}

let lowongan = 0;
let kebutuhan = 0;

for (const file of readdirSync(DIR)) {
  if (!file.endsWith(".json") || ["index.json", "positions.json"].includes(file)) continue;

  const { rows } = JSON.parse(readFileSync(path.join(DIR, file), "utf8"));

  for (const row of rows) {
    if (normalize(row[0]) !== target) continue;
    lowongan += 1;
    kebutuhan += Number(row[4]) || 0;
  }
}

console.log({ jabatan: target, lowongan, kebutuhan });
