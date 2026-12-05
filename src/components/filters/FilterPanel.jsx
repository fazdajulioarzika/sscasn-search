import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { FILTER_FIELDS } from "../../constants/filters";
import ExtraFilterFields from "./ExtraFilterFields";
import KeywordInput from "./KeywordInput";
import SearchFilter from "./SearchFilter";

export default function FilterPanel({ rows, filters, loading, advanced = true }) {
  const { draft, hasPending, setKeyword, setField, setExtra, apply, reset } = filters;

  const handleSubmit = (event) => {
    event.preventDefault();
    apply();
  };

  return (
    <section className="search-panel">
      <div className="panel-title">
        <div>
          <span className="panel-icon"><SlidersHorizontal size={18} /></span>
          <div>
            <h2>Filter pencarian</h2>
            <p>Isi kolom, lalu tekan Terapkan filter atau Enter.</p>
          </div>
        </div>
        <button type="button" className="reset-button" onClick={reset}>
          <RotateCcw size={14} /> Reset filter
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <KeywordInput value={draft.keyword} onChange={setKeyword} />
        <div className="filters-grid">
          {/* Jenis formasi memakai pilihan di ExtraFilterFields, jadi kolom teksnya disembunyikan. */}
          {FILTER_FIELDS.filter((field) => !(advanced && field.key === "jenisFormasi")).map((field) => (
            <SearchFilter
              key={field.key}
              field={field}
              rows={rows}
              query={draft}
              onChange={(value) => setField(field.key, value)}
            />
          ))}
          {advanced && <ExtraFilterFields extra={draft.extra} onChange={setExtra} />}
        </div>
        {advanced && (
          <p className="panel-note">
            Usia dan penghasilan mencocokkan rentang di data formasi; formasi yang tidak mencantumkannya
            tetap tampil. Tes Inggris dibaca dari teks persyaratan. Tahapan tes dan keketatan 2024 adalah
            perkiraan dari data MBNug, jadi periksa pengumuman instansi untuk ketentuan lengkap.
          </p>
        )}
        <div className="filter-actions">
          <span role="status">{hasPending ? "Ada perubahan yang belum diterapkan." : ""}</span>
          <button type="submit" disabled={loading}>
            <Search size={15} /> Terapkan filter
          </button>
        </div>
      </form>
    </section>
  );
}
