import { COMPETITION_LEVELS, NO_APPLICANTS_LEVEL } from "../constants/competition";

// Data pelamar hanya ada di arsip 2024. Nilai 0 tetap dihitung sebagai data.
export const hasApplicants = (item) => Number.isFinite(item.pelamar);

// Pelamar per satu kursi, atau null jika tidak bisa dihitung.
export function getRatio(applicants, seats) {
  const total = Number(seats);
  return Number.isFinite(applicants) && total > 0 ? applicants / total : null;
}

// Kebutuhan dibagi pelamar dalam persen. Null jika belum ada pelamar atau data kosong.
export function getSeatShare(applicants, seats) {
  const total = Number(seats);
  return applicants > 0 && total > 0 ? (total / applicants) * 100 : null;
}

// Ringkasan persaingan satu formasi untuk ditampilkan.
export function getCompetition(item) {
  const seats = Number(item.jumlah);
  if (!hasApplicants(item) || !(seats > 0)) return null;

  const applicants = item.pelamar;
  const share = getSeatShare(applicants, seats);
  if (share === null) {
    return { applicants, seats, percent: null, perSeat: 0, level: NO_APPLICANTS_LEVEL };
  }

  // Dibatasi 100% dan dibulatkan dulu agar angka yang tampil selalu sesuai warnanya.
  const percent = Math.round(Math.min(share, 100) * 10) / 10;
  return {
    applicants,
    seats,
    percent,
    perSeat: applicants / seats,
    level: COMPETITION_LEVELS.find((level) => percent < level.below)
  };
}
