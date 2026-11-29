import { Database, Search } from "lucide-react";
import { TARGET_EVENT } from "../../constants/config";

export function LoadingState() {
  return (
    <div className="loading-state">
      <span className="loader" />
      <strong>Mengambil data formasi</strong>
      <p>Mohon tunggu sebentar.</p>
    </div>
  );
}

export function NoResults({ onReset }) {
  return (
    <div className="no-results">
      <Search size={27} />
      <h3>Formasi tidak ditemukan</h3>
      <p>Coba ubah kata kunci atau kurangi filter pencarian.</p>
      <button type="button" onClick={onReset}>Hapus semua filter</button>
    </div>
  );
}

export function EventNotFound({ events, onReload }) {
  return (
    <div className="no-results">
      <Database size={27} />
      <h3>Data {TARGET_EVENT} belum ditemukan</h3>
      <p>{events.length ? "Event yang tersedia di API saat ini:" : "API tidak mengembalikan data formasi."}</p>
      {events.length > 0 && (
        <ul className="event-list">
          {events.map((name) => <li key={name}>{name}</li>)}
        </ul>
      )}
      <button type="button" onClick={onReload}>Muat ulang</button>
    </div>
  );
}
