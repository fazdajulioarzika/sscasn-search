import { useMemo, useState } from "react";
import { useArchiveIndex } from "./hooks/useArchive";
import { useFormasi } from "./hooks/useFormasi";
import { isTargetEvent, listEvents } from "./utils/event";
import { formatTime } from "./utils/format";
import ArchivePage from "./components/archive/ArchivePage";
import ArchiveStatus from "./components/archive/ArchiveStatus";
import ComparePage from "./components/compare/ComparePage";
import FormasiExplorer from "./components/FormasiExplorer";
import Footer from "./components/layout/Footer";
import Hero from "./components/layout/Hero";
import Topbar from "./components/layout/Topbar";
import Donation from "./components/donation/Donation";

export default function App() {
  const { data, loading, error, lastUpdated, reload } = useFormasi();
  const archive = useArchiveIndex();
  const [view, setView] = useState("current");
  // Instansi arsip dipakai bersama oleh tab arsip dan perbandingan.
  const [archiveAgency, setArchiveAgency] = useState(null);

  const eventRows = useMemo(() => data.filter(isTargetEvent), [data]);
  const availableEvents = useMemo(() => listEvents(data), [data]);

  const renderView = () => {
    if (view === "current") {
      return (
        <>
          <Hero />
          <FormasiExplorer
            rows={eventRows}
            loading={loading}
            error={error}
            note={
              lastUpdated
                ? `Data diperbarui ${formatTime(lastUpdated)}`
                : "Mengambil data dari sumber API."
            }
            availableEvents={availableEvents}
            onReload={reload}
          />
        </>
      );
    }

    if (!archive.data) {
      return (
        <div className="page-gap">
          <ArchiveStatus loading={archive.loading} error={archive.error} />
        </div>
      );
    }

    const shared = {
      agencies: archive.data,
      agencyName: archiveAgency,
      onAgencyChange: setArchiveAgency,
    };

    return view === "archive" ? (
      <ArchivePage {...shared} />
    ) : (
      <ComparePage
        {...shared}
        currentRows={eventRows}
        loading={loading}
        error={error}
      />
    );
  };

  return (
    <div className="app-shell">
      <Topbar
        loading={loading}
        onRefresh={reload}
        view={view}
        onViewChange={setView}
      />
      <main>{renderView()}</main>
      <Footer />
      <Donation />
    </div>
  );
}
