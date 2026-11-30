import { DISABILITY_FORMATION, DISABILITY_REQUIREMENTS, STR_REQUIREMENT } from "../constants/requirements";
import { clean } from "./text";

// Persyaratan dari API ditambah dokumen khusus (STR dan disabilitas).
export function listRequirements(item) {
  // Aturan dokumen tambahan tidak berlaku untuk data arsip.
  if (item.arsip) return [];

  const fromApi = Array.isArray(item.persyaratan)
    ? item.persyaratan.filter((requirement) => clean(requirement?.nama))
    : [];
  const needsStr = String(item.is_butuh_str) === "1";
  const forDisability = clean(item.jenis_formasi).toUpperCase() === DISABILITY_FORMATION;

  return [
    ...fromApi,
    ...(needsStr ? [STR_REQUIREMENT] : []),
    ...(forDisability ? DISABILITY_REQUIREMENTS : [])
  ];
}
