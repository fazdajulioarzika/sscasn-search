import { useMemo } from "react";
import { useFormasi } from "./hooks/useFormasi";
import { useFilters } from "./hooks/useFilters";
import { useSort } from "./hooks/useSort";
import { usePagination } from "./hooks/usePagination";
import { filterRows, indexRows } from "./utils/filtering";
import { isTargetEvent, listEvents } from "./utils/event";
import Topbar from "./components/layout/Topbar";
import Hero from "./components/layout/Hero";
import Footer from "./components/layout/Footer";
import FilterPanel from "./components/filters/FilterPanel";
import ResultsSection from "./components/results/ResultsSection";
import ErrorBanner from "./components/results/ErrorBanner";

export default function App() {
  const { data, loading, error, lastUpdated, reload } = useFormasi();
  const filters = useFilters();

  const eventRows = useMemo(() => data.filter(isTargetEvent), [data]);
  const availableEvents = useMemo(() => listEvents(data), [data]);
  const indexedRows = useMemo(() => indexRows(eventRows), [eventRows]);
  const filteredRows = useMemo(
    () => filterRows(indexedRows, filters.applied).map((row) => row.item),
    [indexedRows, filters.applied]
  );

  const { sort, setSort, sortedRows } = useSort(filteredRows);
  const pagination = usePagination(sortedRows);

  return (
    <div className="app-shell">
      <Topbar loading={loading} onRefresh={reload} />
      <main>
        <Hero />
        <FilterPanel rows={indexedRows} filters={filters} loading={loading} />
        {error && <ErrorBanner message={error} onRetry={reload} />}
        <ResultsSection
          loading={loading}
          error={error}
          lastUpdated={lastUpdated}
          hasEventData={eventRows.length > 0}
          availableEvents={availableEvents}
          pagination={pagination}
          sort={sort}
          onSortChange={setSort}
          onReload={reload}
          onResetFilters={filters.reset}
        />
      </main>
      <Footer />
    </div>
  );
}
