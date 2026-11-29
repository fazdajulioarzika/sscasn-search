export const GAP = "gap";

// Contoh: [1, "gap", 4, 5, 6, "gap", 20]. Panjangnya maksimal 7 item.
export function getPageItems(current, total) {
  const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

  if (total <= 7) return range(1, total);
  if (current <= 4) return [...range(1, 5), GAP, total];
  if (current >= total - 3) return [1, GAP, ...range(total - 4, total)];
  return [1, GAP, ...range(current - 1, current + 1), GAP, total];
}
