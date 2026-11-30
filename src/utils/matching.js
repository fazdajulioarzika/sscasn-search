import { clean, normalize } from "./text";

export const isCpns = (item) => normalize(item.jenis_pengadaan).includes("cpns");

// Isi positions.json: daftar nama jabatan per instansi pada data arsip.
export function buildPositionIndex(json) {
  return new Map(json.agencies.map(([name, positions]) => [
    normalize(name),
    { name, positions: new Set(positions.map(normalize)) }
  ]));
}

// Formasi dianggap sama jika instansi dan nama jabatannya sama.
// Huruf besar/kecil dan spasi ganda diabaikan. Mengembalikan null jika tidak ada.
export function findCompareTarget(index, item) {
  const agency = index?.get(normalize(item.instansi));
  const position = normalize(item.nama_jabatan);
  if (!agency?.positions.has(position)) return null;

  return {
    archive: agency.name,
    current: clean(item.instansi),
    position,
    label: clean(item.nama_jabatan),
    isCpns: isCpns(item)
  };
}
