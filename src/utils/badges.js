import { SKB_TAGS } from "../constants/filters";
import { englishStatus, specialCategory } from "./advancedFilter";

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
export function cardBadges(item) {
  if (item.arsip) return [];
  const badges = [];

  const english = englishStatus(item);
  if (english === "requiredTest" || english === "listedTest") {
    badges.push({ key: english, label: ENGLISH_LABELS[english], tone: "warn" });
  }

  if (item.skb_mode === "non_cat") badges.push({ key: "non_cat", label: "Non-CAT khusus", tone: "warn" });
  for (const tag of Array.isArray(item.skb_tags) ? item.skb_tags : []) {
    if (SKB_TAGS[tag]) badges.push({ key: `tag-${tag}`, label: SKB_TAGS[tag], tone: "info" });
  }

  return badges;
}
