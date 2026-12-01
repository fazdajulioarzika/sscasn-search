import { clean } from "./text";

const numberFormatter = new Intl.NumberFormat("id-ID");
const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0
});

export function formatNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? numberFormatter.format(number) : "0";
}

function formatRupiah(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? rupiahFormatter.format(number) : clean(value);
}

export const formatRatio = (ratio) => (
  ratio === null ? "—" : ratio.toLocaleString("id-ID", { maximumFractionDigits: 1 })
);

// Nilai ujian boleh berkoma, dan data kosong ditampilkan sebagai garis.
export const formatScore = (value) => (
  value === null || value === undefined
    ? "—"
    : value.toLocaleString("id-ID", { maximumFractionDigits: 3 })
);

export function formatPercent(percent) {
  if (percent === null) return "—";
  if (percent < 0.1) return "<0,1%";
  return `${percent.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;
}

export function formatSalary(item, fallback = "—") {
  const min = formatRupiah(item.penghasilan_min);
  const max = formatRupiah(item.penghasilan_max);
  if (min && max) return `${min} – ${max}`;
  return min || max || fallback;
}

export function formatAge({ usia_min: min, usia_max: max }) {
  if (min == null && max == null) return "—";
  return `${min ?? "—"} – ${max ?? "—"} tahun`;
}

export const formatTime = (date) =>
  date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

export const formatDateTimeWib = (date) => `${date.toLocaleString("id-ID", {
  timeZone: "Asia/Jakarta", day: "numeric", month: "long", year: "numeric",
  hour: "2-digit", minute: "2-digit"
})} WIB`;
