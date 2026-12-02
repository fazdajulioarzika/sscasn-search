import { splitEducation } from "./education";
import { normalize } from "./text";

// Jumlah kualifikasi pendidikan unik dibagi kuota. null jika salah satunya tidak ada.
export function competitionScore(item) {
  const quota = Number(item.jumlah);
  const keys = new Set(splitEducation(item.nama_pendidikan).map(normalize));
  if (keys.size === 0 || !Number.isFinite(quota) || quota <= 0) return null;
  return keys.size / quota;
}
