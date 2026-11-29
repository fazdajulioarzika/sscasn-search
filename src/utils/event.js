import { TARGET_YEAR } from "../constants/config";
import { clean, collator, normalize } from "./text";

export const eventLabel = (item) => clean(item.nama_event) || "Event tidak diketahui";

// `nama_event` harus mengandung "CASN Nasional" dan tidak menyebut tahun selain TARGET_YEAR.
export function isTargetEvent(item) {
  const name = normalize(item.nama_event);
  const years = name.match(/20\d{2}/g) ?? [];
  return name.includes("casn nasional") && years.every((year) => year === TARGET_YEAR);
}

export const listEvents = (rows) => [...new Set(rows.map(eventLabel))].sort(collator.compare);
