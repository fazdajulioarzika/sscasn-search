import { useMemo } from "react";
import { useArchiveIndex, usePositionIndex } from "./hooks/useArchive";
import { useFormasi } from "./hooks/useFormasi";
import { useJson } from "./hooks/useJson";
import { useViews } from "./hooks/useViews";
import { EXTRA_ROWS_URL } from "./constants/config";
import { decodeBackup } from "./utils/backup";
import { isTargetEvent, listEvents } from "./utils/event";
import { formatDateTimeWib, formatTime } from "./utils/format";
import { mergeExtraRows } from "./utils/extraRows";
import { findCompareTarget } from "./utils/matching";
import ArchivePage from "./components/archive/ArchivePage";
import ArchiveStatus from "./components/archive/ArchiveStatus";
import ComparePage from "./components/compare/ComparePage";
import Donation from "./components/donation/Donation";
import FormasiExplorer from "./components/FormasiExplorer";
import Footer from "./components/layout/Footer";
import Hero from "./components/layout/Hero";
import Topbar from "./components/layout/Topbar";
import BackupBanner from "./components/results/BackupBanner";

export default function App() {
  const { data, loading, error, lastUpdated, backupTime, liveError, reload } = useFormasi();
  const archive = useArchiveIndex();
  const positionIndex = usePositionIndex();
  const {
    view, archiveAgency, setArchiveAgency, compareFocus,
    changeView, openCompare, backToCurrent, clearFocus
  } = useViews();

  const extra = useJson(EXTRA_ROWS_URL, decodeBackup);
  const allRows = useMemo(() => mergeExtraRows(data, extra.data?.rows), [data, extra.data]);

  const eventRows = useMemo(() => allRows.filter(isTargetEvent), [allRows]);
  const availableEvents = useMemo(() => listEvents(allRows), [allRows]);

  let note = "Mengambil data dari sumber API.";
  if (backupTime) note = `Data cadangan per ${formatDateTimeWib(backupTime)}`;
  else if (lastUpdated) note = `Data diperbarui ${formatTime(lastUpdated)}`;
  const showBackup = Boolean(backupTime) && !loading;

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
    <div className="app-shell">
      <Topbar
        loading={loading}
        isBackup={showBackup}
        onRefresh={reload}
        view={view}
        onViewChange={changeView}
      />
      <main>
        {showBackup && view !== "archive" && (
          <BackupBanner time={backupTime} reason={liveError} onRetry={reload} />
        )}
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
  );
}
