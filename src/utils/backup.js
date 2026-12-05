// Kembalikan format ringkas hasil scripts/ambil-cadangan.mjs menjadi baris data biasa.
export function decodeBackup(json) {
  const fetchedAt = new Date(json?.fetchedAt);
  if (!json?.keys || !json?.values || !json?.rows?.length || Number.isNaN(fetchedAt.getTime())) {
    throw new Error("File data cadangan tidak valid.");
  }
  const labels = json.bandingLabels ?? [];
  const sources = json.bandingSources ?? [];
  const rows = json.rows.map((codes) => {
    const row = Object.fromEntries(
      json.keys.map((key, index) => [key, json.values[index][codes[index]]])
    );
    // Pembanding 2024 menyimpan label dan sumber sebagai nomor urut daftar bersama.
    if (row.banding) {
      const { l, s, ...rest } = row.banding;
      row.banding = { ...rest, label: labels[l] ?? null, sumber: sources[s] ?? null };
    }
    return row;
  });
  return { rows, fetchedAt };
}
