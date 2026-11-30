import { formatNumber } from "../../utils/format";

export default function ResultsHeading({ loading, total, note }) {
  return (
    <div className="results-heading">
      <div>
        <span className="eyebrow">HASIL PENCARIAN</span>
        <h2>{loading ? "Memuat formasi..." : `${formatNumber(total)} formasi ditemukan`}</h2>
        <p>{note}</p>
      </div>
      <div className="result-count">
        <strong>{formatNumber(total)}</strong>
        <span>hasil</span>
      </div>
    </div>
  );
}
