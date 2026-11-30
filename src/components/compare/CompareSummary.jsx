import { ARCHIVE_YEAR, TARGET_YEAR } from "../../constants/config";
import { formatNumber } from "../../utils/format";
import { formatDifference } from "./CompareTable";

export default function CompareSummary({ positions }) {
  const before = positions.reduce((sum, row) => sum + (row.before?.total ?? 0), 0);
  const after = positions.reduce((sum, row) => sum + (row.after?.total ?? 0), 0);
  const matched = positions.filter((row) => row.before && row.after).length;

  const cards = [
    { label: `Kebutuhan ${ARCHIVE_YEAR}`, value: formatNumber(before) },
    { label: `Kebutuhan ${TARGET_YEAR}`, value: formatNumber(after) },
    { label: "Selisih", value: formatDifference(after - before) },
    { label: "Jabatan ada di keduanya", value: `${formatNumber(matched)} dari ${formatNumber(positions.length)}` }
  ];

  return (
    <div className="summary-grid">
      {cards.map((card) => (
        <div key={card.label} className="summary-card">
          <small>{card.label}</small>
          <strong>{card.value}</strong>
        </div>
      ))}
    </div>
  );
}
