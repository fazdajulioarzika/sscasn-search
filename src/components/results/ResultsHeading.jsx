import { formatNumber, formatTime } from "../../utils/format";

export default function ResultsHeading({ loading, total, lastUpdated }) {
  return (
    <div className="results-heading">
      <div>
        <span className="eyebrow">HASIL PENCARIAN</span>
        <h2>{loading ? "Memuat formasi..." : `${formatNumber(total)} formasi ditemukan`}</h2>
        <p>
          {lastUpdated
            ? `Data diperbarui ${formatTime(lastUpdated)}`
            : "Mengambil data dari sumber API."}
        </p>
      </div>
      <div className="result-count">
        <strong>{formatNumber(total)}</strong>
        <span>hasil</span>
      </div>
    </div>
  );
}
