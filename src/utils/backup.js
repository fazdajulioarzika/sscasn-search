// Kembalikan format ringkas hasil scripts/ambil-cadangan.mjs menjadi baris data biasa.
export function decodeBackup(json) {
  const fetchedAt = new Date(json?.fetchedAt);
  if (!json?.keys || !json?.values || !json?.rows?.length || Number.isNaN(fetchedAt.getTime())) {
    throw new Error("File data cadangan tidak valid.");
  }
  const rows = json.rows.map((codes) => Object.fromEntries(
    json.keys.map((key, index) => [key, json.values[index][codes[index]]])
  ));
  return { rows, fetchedAt };
}
