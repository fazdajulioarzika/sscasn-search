import { useEffect, useRef, useState } from "react";

// Tab yang aktif, instansi arsip terpilih, dan perpindahan ke perbandingan.
export function useViews() {
  const [view, setView] = useState("current");
  // Instansi arsip dipakai bersama oleh tab arsip dan perbandingan.
  const [archiveAgency, setArchiveAgency] = useState(null);
  // Jabatan yang dipilih lewat tombol Bandingkan, atau null.
  const [compareFocus, setCompareFocus] = useState(null);
  const returnScroll = useRef(0);

  // Dijalankan setelah modal detail tertutup, agar posisi gulir tidak bergeser lagi.
  useEffect(() => {
    if (compareFocus) window.scrollTo({ top: 0 });
  }, [compareFocus]);

  const changeView = (next) => {
    setCompareFocus(null);
    setView(next);
  };

  const openCompare = (target) => {
    returnScroll.current = window.scrollY;
    setCompareFocus(target);
    setArchiveAgency(target.archive);
    setView("compare");
  };

  const backToCurrent = () => {
    changeView("current");
    // Tunggu daftar tampil lagi sebelum mengembalikan posisi gulir.
    requestAnimationFrame(() => window.scrollTo({ top: returnScroll.current }));
  };

  return {
    view,
    archiveAgency,
    setArchiveAgency,
    compareFocus,
    changeView,
    openCompare,
    backToCurrent,
    clearFocus: () => setCompareFocus(null)
  };
}
