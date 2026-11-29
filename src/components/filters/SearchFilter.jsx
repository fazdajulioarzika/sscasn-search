import { Search, X } from "lucide-react";
import { EMPTY_FIELD } from "../../constants/filters";
import { useCombobox } from "../../hooks/useCombobox";
import { useSuggestions } from "../../hooks/useSuggestions";
import SuggestionMenu from "./SuggestionMenu";

export default function SearchFilter({ field, rows, query, onChange }) {
  const value = query.fields[field.key];
  const inputId = `filter-${field.key}`;
  const listId = `${inputId}-list`;

  const combobox = useCombobox({
    listId,
    onChoose: (text) => onChange({ text, exact: true })
  });
  const suggestions = useSuggestions({ field, rows, query, open: combobox.open });

  return (
    <div className="filter-field">
      <label htmlFor={inputId}>{field.label}</label>
      <div className="combo">
        <Search size={15} className="combo-icon" />
        <input
          id={inputId}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={combobox.open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={combobox.activeId}
          placeholder={`Cari ${field.label.toLowerCase()}...`}
          value={value.text}
          onChange={(event) => {
            onChange({ text: event.target.value, exact: false });
            combobox.show();
          }}
          onFocus={combobox.show}
          onClick={combobox.show}
          onBlur={combobox.hide}
          onKeyDown={(event) => combobox.handleKeyDown(event, suggestions.visible)}
        />
        {value.text && (
          <button
            type="button"
            className="combo-clear"
            aria-label={`Hapus pencarian ${field.label.toLowerCase()}`}
            onClick={() => onChange(EMPTY_FIELD)}
          >
            <X size={15} />
          </button>
        )}
        {combobox.open && (
          <SuggestionMenu
            listId={listId}
            items={suggestions.visible}
            total={suggestions.total}
            activeIndex={combobox.activeIndex}
            onChoose={combobox.choose}
          />
        )}
      </div>
    </div>
  );
}
