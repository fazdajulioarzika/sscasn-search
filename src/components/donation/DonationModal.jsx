import { useLayoutEffect, useRef } from "react";
import { Heart, X } from "lucide-react";

export default function DonationModal({ onClose, onDonate }) {
  const dialogRef = useRef(null);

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
      className="donation-modal"
      aria-labelledby="donation-title"
      onCancel={handleCancel}
      onClick={handleClick}
    >
      <div className="donation-content">
        <button type="button" className="donation-close" aria-label="Tutup" onClick={onClose}>
          <X size={18} />
        </button>
        <span className="donation-icon"><Heart size={24} /></span>
        <h2 id="donation-title">Dukung FormasiFinder</h2>
        <p>
          Web ini gratis dan bukan situs resmi BKN. Kalau terbantu, Anda bisa mentraktir
          untuk biaya domain dan pengembangan fitur. Donasi bersifat sukarela.
        </p>
        <button type="button" className="donation-primary" onClick={onDonate}>
          Traktir lewat Trakteer
        </button>
        <button type="button" className="donation-secondary" onClick={onClose}>
          Nanti saja
        </button>
      </div>
    </dialog>
  );
}
