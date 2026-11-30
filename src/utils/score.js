import { hasApplicants } from "./competition";

// Peserta SKB lebih banyak dari pelamar formasi ini, jadi sebagian berasal dari tempat lain.
export const hasOutsideParticipants = (item) => (
  Boolean(item.nilai) && hasApplicants(item) && item.nilai.participants > item.pelamar
);
