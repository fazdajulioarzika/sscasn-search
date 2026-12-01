// Alur baru portal BKN: daftar event, lalu formasi per event.
export const API_EVENT_URL = "/bkn-api/event";
export const API_SPF_URL = "/bkn-api/spf";
// Alur lama (semua formasi sekaligus), dipakai bila alur baru gagal.
export const API_URL = "/bkn-api/api/formasi";
// Batas menunggu server BKN: sampai mulai menjawab, lalu sampai unduhan selesai.
export const API_RESPONSE_TIMEOUT_MS = 60_000;
export const API_DOWNLOAD_TIMEOUT_MS = 180_000;
// Data cadangan hasil scripts/ambil-cadangan.mjs, dipakai saat API gagal.
export const BACKUP_URL = "/data/cadangan/formasi-2026.json";

export const TARGET_EVENT = "Seleksi CASN Nasional 2026";
export const TARGET_YEAR = "2026";

export const PAGE_SIZE_OPTIONS = [12, 24, 48];
export const MAX_SUGGESTIONS = 50;

// Data arsip hasil scripts/convert-2024.mjs (folder public/data/2024).
export const ARCHIVE_URL = "/data/2024";
export const ARCHIVE_YEAR = "2024";
// Data tambahan 2026 hasil scripts/impor-mbnug.mjs.
export const EXTRA_ROWS_URL = "/data/2026/tambahan-pengumuman.json";
export const AGENCY_INFO_URL = "/data/2026/instansi.json";
