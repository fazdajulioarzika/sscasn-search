import { useMemo, useState } from "react";
import { DEFAULT_SORT } from "../constants/sortOptions";
import { sortRows } from "../utils/sorting";

export function useSort(rows) {
  const [sort, setSort] = useState(DEFAULT_SORT);
  const sortedRows = useMemo(() => sortRows(rows, sort), [rows, sort]);
  return { sort, setSort, sortedRows };
}
