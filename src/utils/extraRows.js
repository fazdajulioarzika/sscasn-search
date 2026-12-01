import { normalize } from "./text";

// Tambahkan formasi dari pengumuman instansi, kecuali instansinya sudah ada di data utama.
export function mergeExtraRows(rows, extra) {
  if (!rows.length || !extra?.length) return rows;
  const known = new Set(rows.map((row) => normalize(row.instansi)));
  const added = extra.filter((row) => !known.has(normalize(row.instansi)));
  return added.length ? rows.concat(added) : rows;
}
