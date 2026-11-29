import { useState } from "react";
import { PAGE_SIZE_OPTIONS } from "../constants/config";

export function usePagination(rows) {
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0]);
  const [page, setPage] = useState(1);
  const [previousRows, setPreviousRows] = useState(rows);

  // Kembali ke halaman 1 setiap kali daftar hasil berubah (filter, urutan, atau data baru).
  if (previousRows !== rows) {
    setPreviousRows(rows);
    setPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const start = (page - 1) * pageSize;

  return {
    page,
    pageSize,
    totalPages,
    totalItems: rows.length,
    pageRows: rows.slice(start, start + pageSize),
    firstItem: rows.length ? start + 1 : 0,
    lastItem: Math.min(start + pageSize, rows.length),
    goToPage: (next) => setPage(Math.min(Math.max(next, 1), totalPages)),
    changePageSize: (size) => {
      setPageSize(size);
      setPage(1);
    }
  };
}
