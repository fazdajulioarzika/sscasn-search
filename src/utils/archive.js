import { ARCHIVE_YEAR } from "../constants/config";

// Urutan nilai mengikuti SCORE_COLUMNS di scripts/convert-2024.mjs.
function decodeScore(values) {
  if (!values) return null;
  const [
    participants, passed, entryMin, entryMedian, entryMax, passMin, passMedian, finalMin,
    // Kolom tambahan, tidak ada pada data lama.
    passMax = null, skbMin = null, skbMedian = null, skbMax = null
  ] = values;
  return {
    participants, passed, entryMin, entryMedian, entryMax, passMin, passMedian, finalMin,
    passMax, skbMin, skbMedian, skbMax
  };
}

// Ubah baris ringkas dari file JSON menjadi bentuk yang sama dengan data API.
export function decodeAgency({ agency, majors, rows }) {
  return rows.map(([position, location, category, path, count, disability, min, max, majorIds, applicants, score], index) => ({
    id: `${ARCHIVE_YEAR}-${index}`,
    arsip: true,
    nama_event: `CPNS ${ARCHIVE_YEAR}`,
    jenis_pengadaan: path,
    instansi: agency,
    nama_jabatan: position,
    lokasi_formasi: location,
    jenis_formasi: category,
    jumlah: count,
    boleh_disabilitas: disability === 1,
    penghasilan_min: min,
    penghasilan_max: max,
    nama_pendidikan: majorIds.map((id) => majors[id]),
    pelamar: applicants ?? null,
    nilai: decodeScore(score)
  }));
}
