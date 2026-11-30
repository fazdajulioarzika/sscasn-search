import { ARCHIVE_YEAR, TARGET_YEAR } from "../../constants/config";
import "./compare-focus.css";

export default function CompareFocus({ label, onBack, onShowAll }) {
  return (
    <div className="compare-focus">
      <div>
        <span className="eyebrow">MEMBANDINGKAN JABATAN</span>
        <h2>{label}</h2>
        <p>
          Angka {ARCHIVE_YEAR} dan {TARGET_YEAR} adalah gabungan formasi jabatan ini di instansi
          tersebut, dari semua lokasi dan jenis formasi.
        </p>
      </div>
      <div className="compare-focus-actions">
        <button type="button" onClick={onBack}>Kembali ke formasi {TARGET_YEAR}</button>
        <button type="button" onClick={onShowAll}>Lihat semua jabatan</button>
      </div>
    </div>
  );
}
