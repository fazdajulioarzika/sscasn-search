import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { FILTER_FIELDS } from "../../constants/filters";
import KeywordInput from "./KeywordInput";
import SearchFilter from "./SearchFilter";

export default function FilterPanel({ rows, filters, loading }) {
  const { draft, hasPending, setKeyword, setField, apply, reset } = filters;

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
          {FILTER_FIELDS.map((field) => (
            <SearchFilter
              key={field.key}
              field={field}
              rows={rows}
              query={draft}
              onChange={(value) => setField(field.key, value)}
            />
          ))}
        </div>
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
