import { useMemo } from "react";
import { useSelectionData } from "../hooks/SelectionContext";
import { useFilters } from "../hooks/useFilters";
import { usePagination } from "../hooks/usePagination";
import { useSort } from "../hooks/useSort";
import { hasApplicants } from "../utils/competition";
import { filterRows, indexRows } from "../utils/filtering";
import FilterPanel from "./filters/FilterPanel";
import ErrorBanner from "./results/ErrorBanner";
import ResultsSection from "./results/ResultsSection";

// Filter, urutan, dan daftar hasil. Dipakai untuk data 2026 maupun arsip.
export default function FormasiExplorer({
  rows, loading, error, note, availableEvents, onReload, getCompareTarget, onCompare
}) {
  const filters = useFilters();
  const selection = useSelectionData();
  const indexedRows = useMemo(() => indexRows(rows, selection), [rows, selection]);
  const filteredRows = useMemo(
    () => filterRows(indexedRows, filters.applied).map((row) => row.item),
    [indexedRows, filters.applied]
  );
  const { sort, setSort, sortedRows } = useSort(filteredRows);
  const pagination = usePagination(sortedRows);
  const showApplicants = useMemo(() => rows.some(hasApplicants), [rows]);

  return (
    <>
      <FilterPanel
        rows={indexedRows}
        filters={filters}
        loading={loading}
        advanced={!rows.some((row) => row.arsip)}
      />
      {error && <ErrorBanner message={error} onRetry={onReload} />}
      <ResultsSection
        loading={loading}
        error={error}
        note={note}
        hasEventData={rows.length > 0}
        availableEvents={availableEvents}
        pagination={pagination}
        sort={sort}
        onSortChange={setSort}
        onReload={onReload}
        onResetFilters={filters.reset}
        showApplicants={showApplicants}
        getCompareTarget={getCompareTarget}
        onCompare={onCompare}
      />
    </>
  );
}
