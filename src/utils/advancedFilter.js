import { EMPTY_EXTRA } from "../constants/filters";
import { clean, normalize } from "./text";

const ENGLISH_PATTERN = /\b(?:toefl|ielts|toeic|duolingo|pte|ept)\b|\bbahasa inggris\b/i;

const toNumber = (value) => {
  if (value === null || value === undefined || clean(value) === "") return null;
  const number = Number(String(value).replace(/[^\d.-]/g, ""));
  return Number.isFinite(number) ? number : null;
};

// Kategori formasi khusus dari kolom `jenis_formasi`.
export function specialCategory(item) {
  const name = normalize(item.jenis_formasi);
  if (name.includes("disabilitas")) return "disabilitas";
  if (name.includes("terbaik")) return "terbaik";
  if (name.includes("papua")) return "papua";
  return "umum";
}

// requiredTest : ada persyaratan tes Inggris yang ditandai wajib oleh BKN
// listedTest   : tes Inggris disebut di persyaratan, tetapi tidak ditandai wajib
// unlistedTest : ada daftar persyaratan, tetapi tidak menyebut tes Inggris
// unknownTest  : tidak ada data persyaratan sama sekali
export function englishStatus(item) {
  const requirements = Array.isArray(item.persyaratan) ? item.persyaratan : [];
  const listed = requirements.filter((requirement) => ENGLISH_PATTERN.test(clean(requirement?.nama)));
  if (listed.some((requirement) => Number(requirement.mandatory) === 1)) return "requiredTest";
  if (listed.length) return "listedTest";
  return requirements.length ? "unlistedTest" : "unknownTest";
}

// Dihitung sekali per baris saat data dimuat.
export function buildExtraIndex(item) {
  return {
    special: specialCategory(item),
    english: englishStatus(item),
    skbMode: item.skb_mode ?? "",
    skbTags: Array.isArray(item.skb_tags) ? item.skb_tags : [],
    ketat: item.banding?.ketat ?? "none",
    ageMin: toNumber(item.usia_min),
    ageMax: toNumber(item.usia_max),
    incomeMin: toNumber(item.penghasilan_min),
    incomeMax: toNumber(item.penghasilan_max)
  };
}

export function hasExtraFilter(extra = EMPTY_EXTRA) {
  return Object.values(extra).some((value) => clean(value) !== "");
}

export function countExtraFilters(extra = EMPTY_EXTRA) {
  const income = clean(extra.incomeMin) !== "" || clean(extra.incomeMax) !== "";
  return [
    clean(extra.age) !== "", income, clean(extra.special) !== "",
    clean(extra.english) !== "", clean(extra.skbMode) !== "",
    clean(extra.skbTag) !== "", clean(extra.ketat) !== ""
  ].filter(Boolean).length;
}

// Data yang tidak mencantumkan usia atau penghasilan tetap tampil, karena
// tidak ada bukti bahwa formasi itu tidak cocok.
export function matchesExtra(info, extra = EMPTY_EXTRA) {
  const age = toNumber(extra.age);
  if (age !== null) {
    if (info.ageMin !== null && age < info.ageMin) return false;
    if (info.ageMax !== null && age > info.ageMax) return false;
  }

  const wantMin = toNumber(extra.incomeMin);
  const wantMax = toNumber(extra.incomeMax);
  if (wantMin !== null || wantMax !== null) {
    const hasIncome = info.incomeMin !== null || info.incomeMax !== null;
    if (hasIncome) {
      // Rentang penghasilan formasi harus beririsan dengan rentang yang dicari.
      const low = info.incomeMin ?? info.incomeMax;
      const high = info.incomeMax ?? info.incomeMin;
      if (wantMin !== null && high < wantMin) return false;
      if (wantMax !== null && low > wantMax) return false;
    }
  }

  const special = clean(extra.special);
  if (special === "any" && info.special === "umum") return false;
  if (special && special !== "any" && info.special !== special) return false;

  if (extra.english && info.english !== extra.english) return false;
  if (extra.skbMode && info.skbMode !== extra.skbMode) return false;
  if (extra.skbTag && !info.skbTags.includes(extra.skbTag)) return false;
  if (extra.ketat && info.ketat !== extra.ketat) return false;

  return true;
}
