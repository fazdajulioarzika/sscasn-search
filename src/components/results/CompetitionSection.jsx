import { Scale } from "lucide-react";
import { COMPETITION_LEVELS } from "../../constants/competition";
import { getCompetition } from "../../utils/competition";
import { formatNumber, formatPercent, formatRatio } from "../../utils/format";
import CompetitionMeter from "./CompetitionMeter";
import DetailSection from "./DetailSection";

function explain({ applicants, seats, percent, perSeat }) {
  if (percent === null) {
    return "Tidak ada pelamar yang lolos administrasi, jadi persentase tidak bisa dihitung.";
  }
  if (applicants <= seats) {
    return "Jumlah pelamar tidak melebihi kebutuhan, sehingga ditampilkan sebagai 100%.";
  }
  return `Kebutuhan setara ${formatPercent(percent)} dari pelamar, atau rata-rata ${formatRatio(perSeat)} pelamar untuk 1 kursi.`;
}

export default function CompetitionSection({ item }) {
  const competition = getCompetition(item);
  if (!competition) return null;
  const { applicants, seats, percent, level } = competition;

  return (
    <DetailSection Icon={Scale} title="Persaingan">
      <div className={`competition-box level-${level.key}`}>
        <div className="competition-top">
          <span className="competition-value">
            <strong>{formatPercent(percent)}</strong> kebutuhan dari yang melamar
          </span>
          <span className="level-tag">{level.label}</span>
        </div>
        <CompetitionMeter percent={percent} />
        <p>{explain(competition)}</p>
        <dl className="competition-facts">
          <div>
            <dt>Pelamar lolos administrasi</dt>
            <dd>{formatNumber(applicants)} orang</dd>
          </div>
          <div>
            <dt>Kebutuhan</dt>
            <dd>{formatNumber(seats)} orang</dd>
          </div>
          {percent !== null && (
            <div>
              <dt>Perhitungan</dt>
              <dd>{formatNumber(seats)} ÷ {formatNumber(applicants)} × 100%</dd>
            </div>
          )}
        </dl>
      </div>

      <ul className="level-legend" aria-label="Keterangan warna">
        {COMPETITION_LEVELS.map(({ key, label, range }) => (
          <li key={key} className={`level-${key}${key === level.key ? " active" : ""}`}>
            <i aria-hidden="true" />
            <span><strong>{label}</strong> {range}</span>
          </li>
        ))}
      </ul>
      <p className="competition-note">
        Makin kecil persentasenya, makin merah. Angka ini dari data 2024 dan bukan peluang lulus,
        karena kelulusan juga bergantung pada hasil SKD dan SKB.
      </p>
    </DetailSection>
  );
}
