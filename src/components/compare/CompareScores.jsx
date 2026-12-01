import { ARCHIVE_YEAR, TARGET_YEAR } from "../../constants/config";
import { formatNumber, formatScore } from "../../utils/format";
import { summarizeScores } from "../../utils/score";

// Ringkasan nilai peserta yang lulus pada satu jabatan di data arsip.
export default function CompareScores({ rows }) {
  const summary = summarizeScores(rows);
  if (!summary) return null;

  const range = (min, max) => (min === null ? "—" : `${formatScore(min)} – ${formatScore(max)}`);

  return (
    <div className="compare-scores score-group">
      <h4>Nilai peserta yang lulus {ARCHIVE_YEAR}</h4>
      <dl>
        <div>
          <dt>SKD (terendah – tertinggi)</dt>
          <dd>{range(summary.skdMin, summary.skdMax)}</dd>
        </div>
        <div>
          <dt>SKB, skala 0–100 (terendah – tertinggi)</dt>
          <dd>{range(summary.skbMin, summary.skbMax)}</dd>
        </div>
        <div>
          <dt>Formasi yang ada datanya</dt>
          <dd>{formatNumber(summary.withData)} dari {formatNumber(rows.length)}</dd>
        </div>
      </dl>
      <p className="panel-note">
        Gabungan semua lokasi dan jenis formasi jabatan ini. Bukan ambang batas {TARGET_YEAR}.
      </p>
    </div>
  );
}
