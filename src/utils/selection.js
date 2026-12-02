import { clean } from "./text";

const isCpns = (item) => !item.arsip && clean(item.jenis_pengadaan).toUpperCase() === "CPNS";

// Ringkasan tahapan seleksi untuk satu formasi. null jika instansinya belum punya ringkasan.
export function selectionFor(item, data) {
  if (!data || !isCpns(item)) return null;
  const key = `${item.instansi}|${clean(item.nama_jabatan).toUpperCase()}`;
  return data.overrides?.[key] ?? data.agencies?.[item.instansi] ?? null;
}

// catOnly = pengumuman menetapkan SKB CAT saja; additional = ada tes tambahan di seluruh formasi instansi.
export function selectionStages(item, data) {
  const agency = data && isCpns(item) ? data.agencies?.[item.instansi] : null;
  return {
    cpns: isCpns(item),
    catOnly: Boolean(agency?.catOnly),
    additional: Boolean(agency?.additionalTests)
  };
}
