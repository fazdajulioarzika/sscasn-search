import { clean, normalize } from "./text";

const ALL_MAJORS = "Semua Kualifikasi Pendidikan";

// Pisahkan daftar pendidikan pada "/" atau "|", kecuali yang berada di dalam kurung.
export function splitEducation(value) {
  // Data arsip sudah berbentuk daftar.
  if (Array.isArray(value)) return value.map(clean).filter(Boolean);

  const parts = [];
  let depth = 0;
  let current = "";

  for (const char of clean(value)) {
    if (char === "(") depth++;
    else if (char === ")") depth = Math.max(0, depth - 1);

    if ((char === "/" || char === "|") && depth === 0) {
      parts.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  parts.push(current);
  return parts.map((part) => part.trim()).filter(Boolean);
}

// "S-1 SEMUA JURUSAN" cocok dengan semua jurusan pada jenjang yang sama.
// Kedua argumen sudah melalui normalize().
export function sameEducation(first, second) {
  if (first === second) return true;
  const [firstLevel, ...firstMajor] = first.split(" ");
  const [secondLevel, ...secondMajor] = second.split(" ");
  const coversAll = [firstMajor, secondMajor].some(
    (major) => major.join(" ") === ALL_MAJORS
  );
  return firstLevel === secondLevel && coversAll;
}

// Daftar prodi tanpa duplikat.
export function listEducation(value) {
  const unique = new Map(
    splitEducation(value).map((name) => [normalize(name), name])
  );
  return [...unique.values()];
}

const isOpenToAll = (list) =>
  list.some((name) => normalize(name).endsWith(ALL_MAJORS));

// Nilai untuk pengurutan: "semua jurusan" dianggap paling banyak, data kosong bernilai null.
export function educationRank(value) {
  const list = listEducation(value);
  if (isOpenToAll(list)) return Number.MAX_SAFE_INTEGER;
  return list.length || null;
}

export function summarizeEducation(list) {
  if (!isOpenToAll(list)) return `${list.length} Kualifikasi Pendidikan`;
  return list.length === 1
    ? "Semua Kualifikasi Pendidikan"
    : `${list.length} Kualifikasi Pendidikan (ada semua)`;
}
