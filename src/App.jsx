import { useMemo } from "react";
import { useArchiveIndex, usePositionIndex } from "./hooks/useArchive";
import { useFormasi } from "./hooks/useFormasi";
import { SelectionProvider } from "./hooks/SelectionContext";
import { useViews } from "./hooks/useViews";
import { isTargetEvent, listEvents } from "./utils/event";
import { formatDateTimeWib } from "./utils/format";
import { findCompareTarget } from "./utils/matching";
import ArchivePage from "./components/archive/ArchivePage";
import ArchiveStatus from "./components/archive/ArchiveStatus";
import ComparePage from "./components/compare/ComparePage";
import Donation from "./components/donation/Donation";
import FormasiExplorer from "./components/FormasiExplorer";
import Footer from "./components/layout/Footer";
import Hero from "./components/layout/Hero";
import Topbar from "./components/layout/Topbar";

export default function App() {
  const { data, loading, error, snapshotTime, reload } = useFormasi();
  const archive = useArchiveIndex();
  const positionIndex = usePositionIndex();
  const {
    view, archiveAgency, setArchiveAgency, compareFocus,
    changeView, openCompare, backToCurrent, clearFocus
  } = useViews();

  const eventRows = useMemo(() => data.filter(isTargetEvent), [data]);
  const availableEvents = useMemo(() => listEvents(data), [data]);

  const note = snapshotTime
    ? `Snapshot data per ${formatDateTimeWib(snapshotTime)}`
    : "Memuat snapshot data.";

  // Tampilan yang memakai data arsip.
  const renderArchiveView = () => {
    if (!archive.data) {
      return <div className="page-gap"><ArchiveStatus loading={archive.loading} error={archive.error} /></div>;
    }

    const shared = {
      agencies: archive.data,
      agencyName: archiveAgency,
      onAgencyChange: setArchiveAgency
    };

    return view === "archive" ? (
      <ArchivePage {...shared} />
    ) : (
      <ComparePage
        {...shared}
        currentRows={eventRows}
        loading={loading}
        error={error}
        focus={compareFocus}
        onClearFocus={clearFocus}
        onBack={backToCurrent}
      />
    );
  };

  return (
    <SelectionProvider>
    <div className="app-shell">
      <Topbar
        loading={loading}
        onRefresh={reload}
        view={view}
        onViewChange={changeView}
      />
      <main>
        {/* Tetap terpasang saat membuka perbandingan, agar filter dan halaman tidak hilang. */}
        {view !== "archive" && (
          <div hidden={view !== "current"}>
            <Hero />
            <FormasiExplorer
              rows={eventRows}
              loading={loading}
              error={error}
              note={note}
              availableEvents={availableEvents}
              onReload={reload}
              getCompareTarget={(item) => findCompareTarget(positionIndex.data, item)}
              onCompare={openCompare}
            />
          </div>
        )}
        {view !== "current" && renderArchiveView()}
      </main>
      <Footer />
      <Donation />
    </div>
    </SelectionProvider>
  );
}
