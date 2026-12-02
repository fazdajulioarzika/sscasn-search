import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { EMPTY_EXTRA, ENGLISH_OPTIONS, SPECIAL_OPTIONS, STAGE_OPTIONS } from "../../constants/filters";
import { countExtraFilters } from "../../utils/advancedFilter";
import "./advanced-filters.css";

function SelectField({ id, label, value, options, onChange }) {
  return (
    <div className="filter-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="plain-select" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
  );
}

function NumberField({ id, label, value, placeholder, min, step, onChange }) {
  return (
    <div className="filter-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className="plain-input"
        type="number"
        inputMode="numeric"
        min={min}
        step={step}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default function AdvancedFilters({ extra = EMPTY_EXTRA, onChange }) {
  const [open, setOpen] = useState(false);
  const count = countExtraFilters(extra);

  return (
    <div className="advanced">
      <button
        type="button"
        className="advanced-toggle"
        aria-expanded={open}
        aria-controls="advanced-body"
        onClick={() => setOpen((value) => !value)}
      >
        Filter lanjutan
        {count > 0 && <span className="advanced-count">{count} aktif</span>}
        <ChevronDown size={16} className={open ? "is-open" : ""} />
      </button>

      {open && (
        <div id="advanced-body" className="advanced-body">
          <div className="filters-grid">
            <NumberField
              id="adv-age" label="Usia saya (tahun)" min="15" step="1" placeholder="Contoh: 27"
              value={extra.age} onChange={(v) => onChange("age", v)}
            />
            <NumberField
              id="adv-income-min" label="Penghasilan minimal (Rp)" min="0" step="100000"
              placeholder="Contoh: 5000000"
              value={extra.incomeMin} onChange={(v) => onChange("incomeMin", v)}
            />
            <NumberField
              id="adv-income-max" label="Penghasilan maksimal (Rp)" min="0" step="100000"
              placeholder="Contoh: 10000000"
              value={extra.incomeMax} onChange={(v) => onChange("incomeMax", v)}
            />
            <SelectField
              id="adv-special" label="Formasi khusus" options={SPECIAL_OPTIONS}
              value={extra.special} onChange={(v) => onChange("special", v)}
            />
            <SelectField
              id="adv-english" label="Tes bahasa Inggris" options={ENGLISH_OPTIONS}
              value={extra.english} onChange={(v) => onChange("english", v)}
            />
            <SelectField
              id="adv-stage" label="Tahapan tes" options={STAGE_OPTIONS}
              value={extra.stage} onChange={(v) => onChange("stage", v)}
            />
          </div>
          <p className="panel-note">
            Usia dan penghasilan mencocokkan rentang di data formasi; formasi yang tidak mencantumkannya
            tetap tampil. Tes bahasa Inggris dibaca dari teks persyaratan, dan tahapan tes dari ringkasan
            pengumuman instansi, jadi periksa pengumuman resmi untuk ketentuan lengkap.
          </p>
        </div>
      )}
    </div>
  );
}
