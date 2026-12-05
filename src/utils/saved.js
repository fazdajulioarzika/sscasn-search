export const SAVED_KEY = "formasifinder.tersimpan.v1";
export const NOTE_LIMIT = 1000;

export const STATUS_OPTIONS = [
  { value: "naksir", label: "Naksir" },
  { value: "rencana", label: "Rencana daftar" },
  { value: "daftar", label: "Sudah daftar" },
  { value: "batal", label: "Tidak jadi" }
];

export const statusLabel = (value) => STATUS_OPTIONS.find((o) => o.value === value)?.label ?? "";

// Hanya ringkasan kecil yang disimpan, supaya formasi yang hilang dari data baru tetap dikenali.
export function snapshotOf(item) {
  return {
    jabatan: String(item.nama_jabatan ?? ""),
    instansi: String(item.instansi ?? ""),
    lokasi: String(item.lokasi_formasi ?? ""),
    jumlah: Number(item.jumlah) || 0
  };
}

// Membersihkan isi dari penyimpanan atau file impor. Entri yang rusak dibuang.
export function sanitize(input) {
  const out = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return out;
  for (const [id, entry] of Object.entries(input)) {
    if (!id || typeof entry !== "object" || entry === null) continue;
    const info = entry.info ?? {};
    out[id] = {
      savedAt: Number.isFinite(entry.savedAt) ? entry.savedAt : Date.now(),
      status: STATUS_OPTIONS.some((o) => o.value === entry.status) ? entry.status : "naksir",
      note: String(entry.note ?? "").slice(0, NOTE_LIMIT),
      info: {
        jabatan: String(info.jabatan ?? "").slice(0, 300),
        instansi: String(info.instansi ?? "").slice(0, 300),
        lokasi: String(info.lokasi ?? "").slice(0, 500),
        jumlah: Number(info.jumlah) || 0
      }
    };
  }
  return out;
}

export function readStorage() {
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    return raw ? sanitize(JSON.parse(raw)) : {};
  } catch {
    return {};
  }
}

// Mengembalikan false jika browser menolak menyimpan.
export function writeStorage(saved) {
  try {
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
    return true;
  } catch {
    return false;
  }
}

export function exportText(saved) {
  return JSON.stringify({ app: "formasifinder", version: 1, exportedAt: new Date().toISOString(), saved }, null, 2);
}

// Isi file impor: { saved: {...} }. Melempar Error berbahasa Indonesia bila tidak valid.
export function parseImport(text) {
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error("File bukan JSON yang valid.");
  }
  if (json?.app !== "formasifinder" || typeof json.saved !== "object") {
    throw new Error("File ini bukan hasil ekspor FormasiFinder.");
  }
  const saved = sanitize(json.saved);
  if (Object.keys(saved).length === 0) throw new Error("File tidak berisi formasi tersimpan.");
  return saved;
}
