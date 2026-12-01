import { ClipboardList } from "lucide-react";
import { ARCHIVE_YEAR, TARGET_YEAR } from "../../constants/config";
import { formatNumber, formatScore } from "../../utils/format";
import { hasOutsideParticipants } from "../../utils/score";
import DetailSection from "./DetailSection";

function ScoreGroup({ title, items }) {
  return (
    <div className="score-group">
      <h4>{title}</h4>
      <dl>
        {items.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function ScoreSection({ item }) {
  const score = item.nilai;
  if (!score) return null;

  const hasSkb = score.skbMin !== null;
  const title = `Nilai ${hasSkb ? "SKD dan SKB" : "SKD"} ${ARCHIVE_YEAR}`;

  return (
    <DetailSection Icon={ClipboardList} title={title}>
      {hasOutsideParticipants(item) && (
        <p className="score-warning">
          Peserta SKB ({formatNumber(score.participants)}) lebih banyak dari pelamar formasi ini
          ({formatNumber(item.pelamar)}). Kemungkinan ada peserta yang dipindahkan dari formasi lain,
          sehingga nilainya tidak mencerminkan pelamar formasi ini saja.
        </p>
      )}
      <ScoreGroup
        title={`Peserta yang lanjut ke SKB (${formatNumber(score.participants)} orang)`}
        items={[
          ["SKD terendah", formatScore(score.entryMin)],
          ["SKD tengah (median)", formatScore(score.entryMedian)],
          ["SKD tertinggi", formatScore(score.entryMax)]
        ]}
      />
      <ScoreGroup
        title={`Peserta yang lulus akhir (${formatNumber(score.passed)} orang)`}
        items={[
          ["SKD terendah", formatScore(score.passMin)],
          ["SKD tengah (median)", formatScore(score.passMedian)],
          ["Nilai akhir terendah", formatScore(score.finalMin)]
        ]}
      />
      {hasSkb && (
        <ScoreGroup
          title="SKB peserta yang lulus akhir (skala 0–100)"
          items={[
            ["SKB terendah", formatScore(score.skbMin)],
            ["SKB tengah (median)", formatScore(score.skbMedian)],
            ["SKB tertinggi", formatScore(score.skbMax)]
          ]}
        />
      )}
      <p className="competition-note">
        Nilai akhir adalah gabungan SKD dan SKB. Angka di atas hasil seleksi {ARCHIVE_YEAR},
        bukan ambang batas {TARGET_YEAR}.
      </p>
    </DetailSection>
  );
}
