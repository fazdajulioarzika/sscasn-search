// Dokumen tambahan yang di web asli SSCASN tidak berasal dari API,
// melainkan ditambahkan langsung di kodenya. Samakan jika aturannya berubah.
export const STR_REQUIREMENT = {
  id: "tambahan-str",
  nama: "Surat Tanda Register (STR) Tenaga Kesehatan",
  mandatory: 1,
  wajib_label: "Wajib Sesuai SE Dirjen SDM Kesehatan Nomor HK.02.02/F/4023/2026"
};

export const DISABILITY_FORMATION = "PENYANDANG DISABILITAS";

export const DISABILITY_REQUIREMENTS = [
  {
    id: "tambahan-surat-disabilitas",
    nama: "Surat Keterangan Disabilitas dari Unit Kesehatan Pemerintah + Surat Disabilitas",
    mandatory: 1,
    jenis_formasi_id: "penyandang-disabilitas",
    jenis_formasi_nama: DISABILITY_FORMATION
  },
  {
    id: "tambahan-video-disabilitas",
    nama: "Link Video Disabilitas",
    mandatory: 1,
    jenis_formasi_id: "penyandang-disabilitas",
    jenis_formasi_nama: DISABILITY_FORMATION
  }
];
