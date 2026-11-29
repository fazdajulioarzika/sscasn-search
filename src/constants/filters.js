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

export const EMPTY_QUERY = {
  keyword: "",
  fields: Object.fromEntries(FILTER_FIELDS.map((field) => [field.key, EMPTY_FIELD]))
};
