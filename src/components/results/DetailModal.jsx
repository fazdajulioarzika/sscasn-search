import { useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";
import { clean } from "../../utils/text";
import SaveButton from "../saved/SaveButton";
import DetailContent from "./DetailContent";

export default function DetailModal({ item, onClose, onCompare }) {
  const dialogRef = useRef(null);

  // showModal() mengunci fokus di dalam modal. close() mengembalikan fokus ke kartu.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  // Tombol Escape.
  const handleCancel = (event) => {
    event.preventDefault();
    onClose();
  };

  // Klik pada area gelap di luar modal.
  const handleClick = (event) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="detail-modal"
      aria-labelledby="detail-title"
      onCancel={handleCancel}
      onClick={handleClick}
    >
      <header className="modal-header">
        <div>
          <span className="eyebrow">DETAIL FORMASI</span>
          <h2 id="detail-title">{clean(item.nama_jabatan) || "Jabatan tidak tersedia"}</h2>
          <p>{clean(item.instansi)}</p>
        </div>
        <SaveButton item={item} />
        <button type="button" className="icon-button" aria-label="Tutup detail" onClick={onClose}>
          <X size={20} />
        </button>
      </header>
      <div className="modal-body">
        <DetailContent item={item} onCompare={onCompare} />
      </div>
    </dialog>
  );
}
