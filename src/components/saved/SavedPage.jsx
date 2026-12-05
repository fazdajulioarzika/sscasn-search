import { useMemo, useRef, useState } from "react";
import { Download, Upload } from "lucide-react";
import { useSaved } from "../../hooks/SavedContext";
import { STATUS_OPTIONS, exportText } from "../../utils/saved";
import FormasiExplorer from "../FormasiExplorer";
import "./saved.css";

export default function SavedPage({ rows, loading, error, note, onReload, getCompareTarget, onCompare }) {
  const { saved, count, remove, importText, persistent } = useSaved();
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState(null);
  const fileRef = useRef(null);

  const byId = useMemo(() => new Map(rows.map((row) => [row.id, row])), [rows]);
  const ready = rows.length > 0;
  const found = useMemo(
    () => Object.keys(saved).map((id) => byId.get(id)).filter(Boolean),
    [saved, byId]
  );
  const shown = status ? found.filter((row) => saved[row.id]?.status === status) : found;
  // Baru dianggap hilang setelah data formasi selesai dimuat.
  const missing = ready ? Object.entries(saved).filter(([id]) => !byId.has(id)) : [];

  const handleExport = () => {
    const blob = new Blob([exportText(saved)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `formasifinder-tersimpan-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (file.size > 5_000_000) throw new Error("File terlalu besar.");
      const result = importText(await file.text());
      setMessage({ ok: true, text: `${result.total} formasi dibaca, ${result.added} baru ditambahkan.` });
    } catch (err) {
      setMessage({ ok: false, text: err.message || "Gagal membaca file." });
    }
  };

  const statusCount = (value) => Object.values(saved).filter((entry) => entry.status === value).length;

  return (
    <div className="page-gap">
      <div className="saved-toolbar">
        <button type="button" className={`chip${status === "" ? " active" : ""}`} onClick={() => setStatus("")}>
          Semua ({count})
        </button>
        {STATUS_OPTIONS.map((option) => (
          <button
            key={option.value} type="button"
            className={`chip${status === option.value ? " active" : ""}`}
            onClick={() => setStatus(option.value)}
          >
            {option.label} ({statusCount(option.value)})
          </button>
        ))}
        <span className="spacer" />
        <button type="button" className="action" onClick={handleExport} disabled={count === 0}>
          <Download size={14} /> Ekspor
        </button>
        <button type="button" className="action" onClick={() => fileRef.current?.click()}>
          <Upload size={14} /> Impor
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={handleImport} />
      </div>

      {!persistent && (
        <p className="saved-message error">
          Browser menolak menyimpan data. Daftar ini hilang saat halaman ditutup; gunakan Ekspor untuk menyimpannya.
        </p>
      )}
      {message && <p className={`saved-message${message.ok ? "" : " error"}`} role="status">{message.text}</p>}

      {missing.length > 0 && (
        <div className="saved-missing">
          <strong>{missing.length} formasi tersimpan tidak ada di data terbaru</strong> (mungkin dihapus atau diganti BKN).
          <ul>
            {missing.map(([id, entry]) => (
              <li key={id}>
                <span>{entry.info.jabatan || id}{entry.info.instansi ? `, ${entry.info.instansi}` : ""}</span>
                <button type="button" onClick={() => remove(id)}>Hapus</button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {count === 0 ? (
        <div className="saved-empty">
          <h3>Belum ada formasi tersimpan</h3>
          <p>Tekan ikon bintang di kartu formasi untuk menyimpannya. Daftar ini tersimpan di browser Anda tanpa login.</p>
        </div>
      ) : (
        <FormasiExplorer
          rows={shown}
          loading={loading}
          error={error}
          note={note}
          availableEvents={[]}
          onReload={onReload}
          getCompareTarget={getCompareTarget}
          onCompare={onCompare}
        />
      )}
    </div>
  );
}
