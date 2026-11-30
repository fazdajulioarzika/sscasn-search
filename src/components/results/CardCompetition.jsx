import { getCompetition } from "../../utils/competition";
import { formatNumber, formatPercent } from "../../utils/format";
import CompetitionMeter from "./CompetitionMeter";

// Hanya memakai <span> karena berada di dalam tombol kartu.
export default function CardCompetition({ item }) {
  const competition = getCompetition(item);
  if (!competition) return null;
  const { applicants, seats, percent, level } = competition;

  return (
    <span className={`card-competition level-${level.key}`}>
      <span className="competition-top">
        <span>
          {percent === null ? "Persentase tidak tersedia" : (
            <><strong>{formatPercent(percent)}</strong> kebutuhan dari pelamar</>
          )}
        </span>
        <span className="level-tag">{level.label}</span>
      </span>
      <CompetitionMeter percent={percent} />
      <span className="competition-caption">
        {formatNumber(applicants)} pelamar untuk {formatNumber(seats)} kebutuhan
      </span>
    </span>
  );
}
