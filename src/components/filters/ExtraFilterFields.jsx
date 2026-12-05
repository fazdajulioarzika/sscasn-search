import {
  EMPTY_EXTRA, ENGLISH_OPTIONS, KETAT_OPTIONS, SKB_MODE_OPTIONS, SKB_TAG_OPTIONS, SPECIAL_OPTIONS
} from "../../constants/filters";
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

function NumberInput({ id, label, value, placeholder, min, step, onChange }) {
  return (
    <input
      id={id}
      aria-label={label}
      className="plain-input"
      type="number"
      inputMode="numeric"
      min={min}
      step={step}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

// Kolom tambahan yang menempati grid yang sama dengan kolom pencarian biasa.
export default function ExtraFilterFields({ extra = EMPTY_EXTRA, onChange }) {
  return (
    <>
      <SelectField
        id="filter-special" label="Jenis formasi" options={SPECIAL_OPTIONS}
        value={extra.special} onChange={(v) => onChange("special", v)}
      />
      <div className="filter-field">
        <label htmlFor="adv-age">Usia saya (tahun)</label>
        <NumberInput
          id="adv-age" label="Usia saya (tahun)" min="15" step="1" placeholder="Contoh: 27"
          value={extra.age} onChange={(v) => onChange("age", v)}
        />
      </div>
      <div className="filter-field">
        <label htmlFor="adv-income-min">Kisaran penghasilan (Rp)</label>
        <div className="range-pair">
          <NumberInput
            id="adv-income-min" label="Penghasilan minimal" min="0" step="100000" placeholder="Minimal"
            value={extra.incomeMin} onChange={(v) => onChange("incomeMin", v)}
          />
          <span aria-hidden="true">–</span>
          <NumberInput
            id="adv-income-max" label="Penghasilan maksimal" min="0" step="100000" placeholder="Maksimal"
            value={extra.incomeMax} onChange={(v) => onChange("incomeMax", v)}
          />
        </div>
      </div>
      <SelectField
        id="adv-english" label="Tes bahasa Inggris" options={ENGLISH_OPTIONS}
        value={extra.english} onChange={(v) => onChange("english", v)}
      />
      <SelectField
        id="adv-skb-mode" label="Tahapan tes SKB" options={SKB_MODE_OPTIONS}
        value={extra.skbMode} onChange={(v) => onChange("skbMode", v)}
      />
      <SelectField
        id="adv-skb-tag" label="Tes tambahan" options={SKB_TAG_OPTIONS}
        value={extra.skbTag} onChange={(v) => onChange("skbTag", v)}
      />
      <SelectField
        id="adv-ketat" label="Keketatan di 2024" options={KETAT_OPTIONS}
        value={extra.ketat} onChange={(v) => onChange("ketat", v)}
      />
    </>
  );
}
