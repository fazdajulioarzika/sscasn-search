import { createContext, useContext } from "react";
import { SELECTION_URL } from "../constants/config";
import { useJson } from "./useJson";

const SelectionContext = createContext(null);
const asIs = (json) => json;

// Data tahapan seleksi dimuat sekali dan dibagikan ke kartu, detail, dan filter.
export function SelectionProvider({ children }) {
  const { data } = useJson(SELECTION_URL, asIs);
  return <SelectionContext.Provider value={data}>{children}</SelectionContext.Provider>;
}

export const useSelectionData = () => useContext(SelectionContext);
