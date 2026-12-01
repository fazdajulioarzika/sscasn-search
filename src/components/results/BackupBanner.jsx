import { AlertTriangle } from "lucide-react";
import { formatDateTimeWib } from "../../utils/format";
import "./backup.css";

export default function BackupBanner({ time, onRetry }) {
  return (
    <div className="backup-banner" role="status">
      <AlertTriangle size={19} />
      <div>
        <strong>Server BKN sedang bermasalah</strong>
        <p>
          Menampilkan data cadangan per {formatDateTimeWib(time)}. Jumlah formasi dan
          persyaratan bisa sudah berubah, jadi periksa kembali di portal resmi SSCASN.
        </p>
      </div>
      <button type="button" onClick={onRetry}>Coba lagi</button>
    </div>
  );
}
