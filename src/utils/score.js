import { hasApplicants } from "./competition";

// Peserta SKB lebih banyak dari pelamar formasi ini, jadi sebagian berasal dari tempat lain.
export const hasOutsideParticipants = (item) => (
  Boolean(item.nilai) && hasApplicants(item) && item.nilai.participants > item.pelamar
);

const lowest = (values) => (values.length ? values.reduce((a, b) => Math.min(a, b)) : null);
const highest = (values) => (values.length ? values.reduce((a, b) => Math.max(a, b)) : null);

// Gabungan nilai peserta lulus dari beberapa formasi. null jika tidak ada datanya.
export function summarizeScores(rows) {
  const scores = rows.map((row) => row.nilai).filter((score) => score && score.passMin !== null);
  if (!scores.length) return null;
  const collect = (key) => scores.map((score) => score[key]).filter((value) => value != null);

  return {
    withData: scores.length,
    skdMin: lowest(collect("passMin")),
    skdMax: highest(collect("passMax")),
    skbMin: lowest(collect("skbMin")),
    skbMax: highest(collect("skbMax"))
  };
}
