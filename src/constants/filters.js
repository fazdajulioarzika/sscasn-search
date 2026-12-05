import { sameEducation, splitEducation } from "../utils/education";

// Tambah atau hapus kategori pencarian cukup dari daftar ini.
// `isSame` (opsional) mengatur pencocokan saat nilai dipilih dari daftar saran.
export const FILTER_FIELDS = [
  { key: "instansi", label: "Instansi", getValues: (item) => [item.instansi] },
  { key: "jabatan", label: "Nama jabatan", getValues: (item) => [item.nama_jabatan] },
  { key: "lokasi", label: "Lokasi formasi", getValues: (item) => [item.lokasi_formasi] },
  { key: "jenisFormasi", label: "Jenis formasi", getValues: (item) => [item.jenis_formasi] },
  {
    key: "pendidikan",
    label: "Pendidikan",
    getValues: (item) => splitEducation(item.nama_pendidikan),
    isSame: sameEducation
  }
];

// text = isi kolom, exact = true jika dipilih dari daftar saran.
export const EMPTY_FIELD = { text: "", exact: false };

// Filter lanjutan. Semua berupa teks supaya mudah dibandingkan dan disimpan di form.
export const EMPTY_EXTRA = { age: "", incomeMin: "", incomeMax: "", special: "", english: "", skbMode: "", skbTag: "", ketat: "" };

export const SPECIAL_OPTIONS = [
  { value: "", label: "Semua jenis" },
  { value: "umum", label: "Umum" },
  { value: "any", label: "Semua formasi khusus" },
  { value: "disabilitas", label: "Penyandang disabilitas" },
  { value: "terbaik", label: "Lulusan terbaik" },
  { value: "papua", label: "Putra/putri Papua" }
];

export const ENGLISH_OPTIONS = [
  { value: "", label: "Semua formasi" },
  { value: "requiredTest", label: "Tes Inggris wajib (ditandai BKN)" },
  { value: "listedTest", label: "Tes Inggris tercantum" },
  { value: "unlistedTest", label: "Tes Inggris tidak tercantum" },
  { value: "unknownTest", label: "Tanpa data persyaratan" }
];

export const SKB_MODE_OPTIONS = [
  { value: "", label: "Semua tahapan" },
  { value: "cat_only", label: "SKB seluruhnya CAT BKN" },
  { value: "cat_plus", label: "CAT BKN + tes tambahan" },
  { value: "non_cat", label: "Non-CAT khusus" }
];

// Kata kunci tes tambahan dari data MBNug.
export const SKB_TAGS = {
  praktik: "Tes praktik",
  wawancara: "Wawancara",
  kesamaptaan: "Kesamaptaan",
  kesehatan: "Tes kesehatan",
  psikotes: "Psikotes",
  mental: "Tes mental",
  sertifikat: "Sertifikat",
  bahasa: "Tes bahasa"
};

export const SKB_TAG_OPTIONS = [
  { value: "", label: "Semua tes tambahan" },
  ...Object.entries(SKB_TAGS).map(([value, label]) => ({ value, label }))
];

export const KETAT_OPTIONS = [
  { value: "", label: "Semua tingkat" },
  { value: "Sangat Ketat", label: "Sangat ketat" },
  { value: "Moderat", label: "Moderat" },
  { value: "Sangat Longgar", label: "Sangat longgar" },
  { value: "Tanpa Pelamar", label: "Tanpa pelamar" },
  { value: "none", label: "Tanpa pembanding 2024" }
];

export const EMPTY_QUERY = {
  keyword: "",
  fields: Object.fromEntries(FILTER_FIELDS.map((field) => [field.key, EMPTY_FIELD])),
  extra: EMPTY_EXTRA
};
