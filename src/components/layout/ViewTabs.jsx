import { ARCHIVE_YEAR, TARGET_YEAR } from "../../constants/config";

const VIEWS = [
  { key: "current", label: `Formasi ${TARGET_YEAR}` },
  { key: "archive", label: `Formasi ${ARCHIVE_YEAR}` },
  { key: "compare", label: "Perbandingan" }
];

export default function ViewTabs({ active, onChange }) {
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
          {view.label}
        </button>
      ))}
    </nav>
  );
}
