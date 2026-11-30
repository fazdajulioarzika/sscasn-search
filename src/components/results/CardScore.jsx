import { formatScore } from "../../utils/format";
import { hasOutsideParticipants } from "../../utils/score";

// Hanya memakai <span> karena berada di dalam tombol kartu.
export default function CardScore({ item }) {
  if (!item.nilai) return null;

  return (
    <span className="card-score">
      <span className="card-score-row">
        <span>SKD terendah masuk SKB</span>
        <strong>{formatScore(item.nilai.entryMin)}</strong>
      </span>
      {hasOutsideParticipants(item) && (
        <span className="score-flag">Ada peserta dari luar pelamar formasi ini</span>
      )}
    </span>
  );
}
