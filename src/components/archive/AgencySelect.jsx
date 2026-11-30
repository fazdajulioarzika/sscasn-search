import { useState } from "react";
import { normalize } from "../../utils/text";

// Kolom pencarian instansi. Pilihan berlaku setelah namanya cocok dengan daftar.
export default function AgencySelect({ id, label, names, value, onChange }) {
  const [text, setText] = useState(value ?? "");

  const handleChange = (event) => {
    setText(event.target.value);
    const match = names.find((name) => normalize(name) === normalize(event.target.value));
    if (match) onChange(match);
  };

  return (
    <div className="filter-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="search"
        className="agency-input"
        list={`${id}-list`}
        placeholder="Ketik nama instansi, lalu pilih..."
        value={text}
        onChange={handleChange}
        onBlur={() => setText(value ?? "")}
      />
      <datalist id={`${id}-list`}>
        {names.map((name) => <option key={name} value={name} />)}
      </datalist>
    </div>
  );
}
