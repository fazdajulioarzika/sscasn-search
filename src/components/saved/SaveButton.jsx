import { Star } from "lucide-react";
import { useSaved } from "../../hooks/SavedContext";
import "./saved.css";

// Tombol bintang. Data arsip dan formasi tanpa ID tidak bisa disimpan.
export default function SaveButton({ item, className = "" }) {
  const { saved, toggle } = useSaved();
  if (item.arsip || !item.id) return null;
  const active = Boolean(saved[item.id]);

  return (
    <button
      type="button"
      className={`save-button${active ? " active" : ""} ${className}`}
      aria-pressed={active}
      aria-label={active ? "Hapus dari tersimpan" : "Simpan formasi ini"}
      title={active ? "Hapus dari tersimpan" : "Simpan formasi ini"}
      onClick={(event) => { event.stopPropagation(); toggle(item); }}
    >
      <Star size={17} fill={active ? "currentColor" : "none"} />
    </button>
  );
}
