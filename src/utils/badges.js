import { englishStatus, specialCategory } from "./advancedFilter";
import { selectionFor, selectionStages } from "./selection";

const SPECIAL_LABELS = {
  disabilitas: "Penyandang disabilitas",
  terbaik: "Lulusan terbaik",
  papua: "Putra/putri Papua"
};

// Label formasi khusus; null untuk formasi umum dan data arsip.
export function specialLabel(item) {
  return item.arsip ? null : SPECIAL_LABELS[specialCategory(item)] ?? null;
}

export const ENGLISH_LABELS = {
  requiredTest: "Tes Inggris wajib",
  listedTest: "Tes Inggris tercantum",
  unlistedTest: "Tes Inggris tidak tercantum",
  unknownTest: "Status tes Inggris tidak tersedia"
};

// Badge di kartu (selain formasi khusus, yang tampil di baris atas kartu). Data arsip tidak punya badge.
// tone: "info" (hijau), "warn" (kuning).
export function cardBadges(item, selectionData) {
  if (item.arsip) return [];
  const badges = [];

  const english = englishStatus(item);
  if (english === "requiredTest" || english === "listedTest") {
    badges.push({ key: english, label: ENGLISH_LABELS[english], tone: "warn" });
  }

  const stages = selectionStages(item, selectionData);
  if (stages.additional) badges.push({ key: "additional", label: "Ada tes tambahan", tone: "warn" });
  else if (stages.catOnly) badges.push({ key: "catOnly", label: "SKB CAT saja", tone: "info" });

  const selection = selectionFor(item, selectionData);
  if (stages.cpns && selectionData && (!selection || selection.needsReview)) {
    badges.push({ key: "review", label: "Cek tahapan ke sumber", tone: "warn" });
  }
  return badges;
}
