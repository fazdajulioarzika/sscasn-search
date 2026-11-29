import { AlertCircle } from "lucide-react";

export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner">
      <AlertCircle size={19} />
      <div>
        <strong>Gagal memuat data</strong>
        <p>{message}</p>
        <button type="button" onClick={onRetry}>Coba lagi</button>
      </div>
    </div>
  );
}
