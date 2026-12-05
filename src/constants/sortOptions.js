import { getSeatShare } from "../utils/competition";
import { competitionScore } from "../utils/competitionScore";
import { educationRank } from "../utils/education";
import { clean, toPositiveNumber } from "../utils/text";

export const SORT_OPTIONS = [
  {
    key: "jumlah",
    label: "Jumlah kebutuhan",
    type: "number",
    getValue: (item) => toPositiveNumber(item.jumlah)
  },
  {
    key: "pendidikan",
    label: "Jumlah kualifikasi pendidikan",
    type: "number",
    getValue: (item) => educationRank(item.nama_pendidikan)
  },
  {
    key: "pelamar",
    label: "Jumlah pelamar",
    type: "number",
    needsApplicants: true,
    getValue: (item) => item.pelamar ?? null
  },
  {
    key: "persaingan",
    label: "Persentase kebutuhan dari pelamar",
    type: "number",
    needsApplicants: true,
    getValue: (item) => getSeatShare(item.pelamar, item.jumlah)
  },
  {
    key: "rasio",
    label: "Persaingan terendah (perkiraan kualifikasi per kuota)",
    type: "number",
    defaultDirection: "asc",
    getValue: (item) => (item.arsip ? null : competitionScore(item))
  },
  {
    key: "rasio2024",
    label: "Pelamar per kursi di 2024 (pembanding)",
    type: "number",
    defaultDirection: "asc",
    getValue: (item) => (item.arsip ? null : item.banding?.rasio ?? null)
  },
  { key: "jabatan", label: "Nama jabatan", type: "text", getValue: (item) => clean(item.nama_jabatan) },
  { key: "instansi", label: "Instansi", type: "text", getValue: (item) => clean(item.instansi) },
  { key: "lokasi", label: "Lokasi formasi", type: "text", getValue: (item) => clean(item.lokasi_formasi) },
  { key: "jenisFormasi", label: "Jenis formasi", type: "text", getValue: (item) => clean(item.jenis_formasi) },
  {
    key: "gaji",
    label: "Penghasilan maksimum",
    type: "number",
    getValue: (item) => toPositiveNumber(item.penghasilan_max) ?? toPositiveNumber(item.penghasilan_min)
  }
];

export const DEFAULT_SORT = { key: "", direction: "asc" };
