import { FILTER_FIELDS } from "../constants/filters";
import { buildExtraIndex, hasExtraFilter, matchesExtra } from "./advancedFilter";
import { clean, collator, normalize } from "./text";

const KEYWORD_KEYS = [
  "nama_jabatan", "instansi", "lokasi_formasi", "jenis_formasi",
  "jenis_pengadaan", "nama_pendidikan", "jobdesc"
];

// Teks setiap baris disiapkan sekali setelah data dimuat, bukan setiap kali menyaring.
export function indexRows(rows, selection) {
  return rows.map((item) => ({
    item,
    extra: buildExtraIndex(item, selection),
    text: normalize(KEYWORD_KEYS.map((key) => clean(item[key])).join(" ")),
    values: Object.fromEntries(FILTER_FIELDS.map((field) => [
      field.key,
      field.getValues(item)
        .map(clean)
        .filter(Boolean)
        .map((raw) => ({ raw, norm: normalize(raw) }))
    ]))
  }));
}

function matchesField(row, { key, query, exact, isSame }) {
  return row.values[key].some(({ norm }) => {
    if (!exact) return norm.includes(query);
    return isSame ? isSame(norm, query) : norm === query;
  });
}

// `skipKey` dipakai saat menyusun saran: kolom yang sedang diisi tidak ikut menyaring.
export function filterRows(rows, { keyword, fields, extra }, skipKey) {
  const keywordQuery = normalize(keyword);
  const activeFields = FILTER_FIELDS
    .filter((field) => field.key !== skipKey)
    .map((field) => ({
      ...field,
      query: normalize(fields[field.key].text),
      exact: fields[field.key].exact
    }))
    .filter((field) => field.query);

  const useExtra = hasExtraFilter(extra);

  return rows.filter((row) =>
    (!keywordQuery || row.text.includes(keywordQuery))
    && activeFields.every((field) => matchesField(row, field))
    && (!useExtra || matchesExtra(row.extra, extra)));
}

// Daftar nilai unik satu kategori: [teks asli, teks untuk pencarian].
export function listFieldValues(rows, query, key) {
  const values = new Map();
  for (const row of filterRows(rows, query, key)) {
    for (const { raw, norm } of row.values[key]) values.set(raw, norm);
  }
  return [...values].sort((a, b) => collator.compare(a[0], b[0]));
}
