import { formatNumber } from "../../utils/format";

export default function SuggestionMenu({ listId, items, total, activeIndex, onChoose }) {
  return (
    // preventDefault mencegah input kehilangan fokus saat daftar diklik.
    <div className="combo-menu" onMouseDown={(event) => event.preventDefault()}>
      <ul id={listId} role="listbox">
        {items.map((item, index) => (
          <li
            key={item}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={index === activeIndex}
            className={index === activeIndex ? "active" : ""}
            onClick={() => onChoose(item)}
          >
            {item}
          </li>
        ))}
      </ul>
      {total === 0 && <p className="combo-note">Tidak ada yang cocok.</p>}
      {total > items.length && (
        <p className="combo-note">
          Menampilkan {items.length} dari {formatNumber(total)}. Ketik untuk mempersempit.
        </p>
      )}
    </div>
  );
}
