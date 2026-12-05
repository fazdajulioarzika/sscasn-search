import { ARCHIVE_YEAR } from "../../constants/config";
import { formatRatio } from "../../utils/format";

const TONE = { "Sangat Ketat": "sangat-ketat", Moderat: "sedang", "Sangat Longgar": "longgar", "Tanpa Pelamar": "kosong" };

// Hanya <span>, karena berada di dalam tombol kartu.
export default function CardBanding({ item }) {
  const b = item.banding;
  if (item.arsip || !b || b.rasio == null) return null;
  return (
    <span className={`card-banding level-${TONE[b.ketat] ?? "sedang"}`}>
      <strong>{ARCHIVE_YEAR}:</strong> {formatRatio(b.rasio)} pelamar per kursi
      {b.ketat ? ` · ${b.ketat}` : ""}
    </span>
  );
}
