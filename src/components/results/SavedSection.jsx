import { NotebookPen } from "lucide-react";
import { useSaved } from "../../hooks/SavedContext";
import { NOTE_LIMIT, STATUS_OPTIONS } from "../../utils/saved";
import DetailSection from "./DetailSection";
import "../saved/saved.css";

// Status dan catatan pribadi, hanya tampil untuk formasi yang sudah disimpan.
export default function SavedSection({ item }) {
  const { saved, update, persistent } = useSaved();
  const entry = item.id ? saved[item.id] : null;
  if (item.arsip || !entry) return null;

  return (
    <DetailSection Icon={NotebookPen} title="Catatan saya">
      <div className="saved-form">
        <label htmlFor="saved-status">Status</label>
        <select
          id="saved-status" className="plain-select" value={entry.status}
          onChange={(e) => update(item.id, { status: e.target.value })}
        >
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <label htmlFor="saved-note">Catatan</label>
        <textarea
          id="saved-note" rows={3} maxLength={NOTE_LIMIT} value={entry.note}
          placeholder="Contoh: daftar sebelum 20 Des, siapkan sertifikat TOEFL"
          onChange={(e) => update(item.id, { note: e.target.value })}
        />
        <small>
          Disimpan di browser ini saja.{!persistent && " Browser menolak menyimpan, jadi catatan hilang saat halaman ditutup."}
        </small>
      </div>
    </DetailSection>
  );
}
