import { ARCHIVE_URL } from "../constants/config";
import { decodeAgency } from "../utils/archive";
import { useJson } from "./useJson";

const getAgencies = (json) => json.agencies;

export const useArchiveIndex = () => useJson(`${ARCHIVE_URL}/index.json`, getAgencies);

export const useArchiveAgency = (agency) =>
  useJson(agency ? `${ARCHIVE_URL}/${agency.file}` : null, decodeAgency);
