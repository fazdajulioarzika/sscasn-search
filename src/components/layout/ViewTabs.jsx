import { useSaved } from "../../hooks/SavedContext";
import { ARCHIVE_YEAR, TARGET_YEAR } from "../../constants/config";

const VIEWS = [
  { key: "current", label: `Formasi ${TARGET_YEAR}` },
  { key: "archive", label: `Formasi ${ARCHIVE_YEAR}` },
  { key: "compare", label: "Perbandingan" },
  { key: "saved", label: "Tersimpan" }
];

export default function ViewTabs({ active, onChange }) {
  const { count } = useSaved();

  // Menu selalu terlihat di header, jadi halaman baru dimulai dari atas.
  const handleSelect = (key) => {
    onChange(key);
    window.scrollTo({ top: 0 });
  };

  return (
    <nav className="view-tabs" aria-label="Pilih tampilan">
      {VIEWS.map((view) => (
        <button
          key={view.key}
          type="button"
          className={view.key === active ? "active" : ""}
          aria-current={view.key === active ? "page" : undefined}
          onClick={() => handleSelect(view.key)}
        >
          {view.label}{view.key === "saved" && count > 0 ? ` (${count})` : ""}
        </button>
      ))}
    </nav>
  );
}
