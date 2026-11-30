import { ARCHIVE_YEAR } from "../constants/config";

// Ubah baris ringkas dari file JSON menjadi bentuk yang sama dengan data API.
export function decodeAgency({ agency, majors, rows }) {
  return rows.map(([position, location, category, path, count, disability, min, max, majorIds, applicants], index) => ({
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
    pelamar: applicants ?? null
  }));
}
