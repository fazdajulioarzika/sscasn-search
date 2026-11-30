// Warna ditentukan dari persentase kebutuhan terhadap jumlah pelamar.
// Urut dari yang terkecil (paling merah). "below" adalah batas atas, tidak termasuk.
export const COMPETITION_LEVELS = [
  { key: "sangat-ketat", below: 5, label: "Sangat ketat", range: "di bawah 5%" },
  { key: "ketat", below: 10, label: "Ketat", range: "5% sampai di bawah 10%" },
  { key: "cukup-ketat", below: 20, label: "Cukup ketat", range: "10% sampai di bawah 20%" },
  { key: "sedang", below: 50, label: "Sedang", range: "20% sampai di bawah 50%" },
  { key: "longgar", below: Infinity, label: "Longgar", range: "50% ke atas" }
];

export const NO_APPLICANTS_LEVEL = { key: "kosong", label: "Belum ada pelamar" };
