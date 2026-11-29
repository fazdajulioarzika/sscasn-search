import { SORT_OPTIONS } from "../constants/sortOptions";
import { clean, collator } from "./text";

const isEmpty = (value) => value === null || value === "";

const compareByName = (a, b) =>
  collator.compare(clean(a.nama_jabatan), clean(b.nama_jabatan)) ||
  collator.compare(clean(a.instansi), clean(b.instansi));
export function sortRows(rows, { key, direction }) {
  const option = SORT_OPTIONS.find((item) => item.key === key);
  if (!option) return rows;
  const sign = direction === "asc" ? 1 : -1;

  // Nilai tiap baris dihitung sekali saja, bukan di setiap perbandingan.
  const entries = rows.map((item) => ({ item, value: option.getValue(item) }));

  entries.sort((a, b) => {
    // Data kosong selalu di bagian bawah, apa pun arah urutannya.
    if (isEmpty(a.value) || isEmpty(b.value)) {
      return Number(isEmpty(a.value)) - Number(isEmpty(b.value));
    }
    const result =
      option.type === "number"
        ? a.value - b.value
        : collator.compare(a.value, b.value);
    // Jika nilainya sama, urutkan menurut nama jabatan lalu instansi.
    return result * sign || compareByName(a.item, b.item);
  });

  return entries.map((entry) => entry.item);
}
