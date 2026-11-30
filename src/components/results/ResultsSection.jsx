import { useRef, useState } from "react";
import DetailModal from "./DetailModal";
import FormasiCard from "./FormasiCard";
import Pagination from "./Pagination";
import ResultsHeading from "./ResultsHeading";
import SortControl from "./SortControl";
import { EventNotFound, LoadingState, NoResults } from "./StatusViews";

export default function ResultsSection({
  loading, error, note, hasEventData, availableEvents, pagination,
  sort, onSortChange, onReload, onResetFilters, showApplicants
}) {
  const sectionRef = useRef(null);
  const [selected, setSelected] = useState(null);
  const hasResults = !loading && pagination.totalItems > 0;

  const changePage = (page) => {
    pagination.goToPage(page);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderContent = () => {
    if (loading) return <LoadingState />;
    if (!hasEventData) {
      // Pesan error sudah ditampilkan oleh ErrorBanner.
      return error ? null : <EventNotFound events={availableEvents} onReload={onReload} />;
    }
    if (!hasResults) return <NoResults onReset={onResetFilters} />;

    return (
      <>
        <div className="cards-grid">
          {pagination.pageRows.map((item, index) => (
            <FormasiCard
              key={item.id ?? `${item.nama_jabatan}-${item.instansi}-${index}`}
              item={item}
              onClick={() => setSelected(item)}
            />
          ))}
        </div>
        <Pagination {...pagination} onPageChange={changePage} />
      </>
    );
  };

  return (
    <section className="results-section" ref={sectionRef}>
      <ResultsHeading loading={loading} total={pagination.totalItems} note={note} />
      {hasResults && (
        <SortControl sort={sort} onChange={onSortChange} showApplicants={showApplicants} />
      )}
      {renderContent()}
      {selected && <DetailModal item={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
