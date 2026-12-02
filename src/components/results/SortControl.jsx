import { ArrowDown, ArrowUp } from "lucide-react";
import { DEFAULT_SORT, SORT_OPTIONS } from "../../constants/sortOptions";

const DIRECTION_LABELS = {
  number: { asc: "Terkecil dulu", desc: "Terbesar dulu" },
  text: { asc: "A ke Z", desc: "Z ke A" }
};

export default function SortControl({ sort, onChange, showApplicants }) {
  const options = SORT_OPTIONS.filter((item) => showApplicants || !item.needsApplicants);
  const option = SORT_OPTIONS.find((item) => item.key === sort.key);
  const ascending = sort.direction === "asc";

  const handleSelect = (event) => {
    const next = SORT_OPTIONS.find((item) => item.key === event.target.value);
    if (!next) return onChange(DEFAULT_SORT);
    // Angka dimulai dari yang terbesar, teks dari A.
    onChange({
      key: next.key,
      direction: next.defaultDirection ?? (next.type === "number" ? "desc" : "asc")
    });
  };

  const toggleDirection = () => onChange({ ...sort, direction: ascending ? "desc" : "asc" });

  return (
    <div className="sort-bar">
      <label htmlFor="sort-key">Urutkan</label>
      <select id="sort-key" value={sort.key} onChange={handleSelect}>
        <option value="">Urutan asli data</option>
        {options.map((item) => (
          <option key={item.key} value={item.key}>{item.label}</option>
        ))}
      </select>
      {option && (
        <button type="button" onClick={toggleDirection}>
          {ascending ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
          {DIRECTION_LABELS[option.type][sort.direction]}
        </button>
      )}
    </div>
  );
}
