import { ARCHIVE_YEAR } from "../../constants/config";

export default function ArchiveStatus({ loading, error }) {
  if (loading) {
    return (
      <div className="loading-state">
        <span className="loader" />
        <strong>Memuat data {ARCHIVE_YEAR}</strong>
      </div>
    );
  }
  return (
    <div className="no-results">
      <h3>Data {ARCHIVE_YEAR} belum tersedia</h3>
      <p>{error}</p>
      <p>Jalankan scripts/convert-2024.mjs, lalu pastikan folder public/data/2024 ikut di-push.</p>
    </div>
  );
}
