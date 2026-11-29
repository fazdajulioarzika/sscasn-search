import { Search, X } from "lucide-react";

export default function KeywordInput({ value, onChange }) {
  return (
    <label className="keyword-search">
      <Search size={19} />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Cari jabatan, instansi, lokasi, atau kata kunci..."
      />
      {value && (
        <button type="button" aria-label="Hapus kata kunci" onClick={() => onChange("")}>
          <X size={17} />
        </button>
      )}
    </label>
  );
}
