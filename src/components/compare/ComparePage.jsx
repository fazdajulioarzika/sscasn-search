import { useMemo, useState } from "react";
import { ARCHIVE_YEAR, TARGET_YEAR } from "../../constants/config";
import { useArchiveAgency } from "../../hooks/useArchive";
import { isCpns } from "../../utils/matching";
import { clean, collator, normalize } from "../../utils/text";
import AgencySelect from "../archive/AgencySelect";
import ArchiveStatus from "../archive/ArchiveStatus";
import CompareResult from "./CompareResult";

export default function ComparePage({
  agencies, agencyName, onAgencyChange, currentRows, loading, error,
  focus, onClearFocus, onBack
}) {
  // Pilihan manual instansi 2026, berlaku untuk instansi arsip yang sedang dipilih.
  const [manual, setManual] = useState(
    () => ({ archive: focus?.archive ?? null, name: focus?.current ?? null })
  );
  // Formasi non-CPNS yang dibandingkan tidak boleh tersaring keluar.
  const [onlyCpns, setOnlyCpns] = useState(() => focus?.isCpns ?? true);

  const agency = agencies.find((item) => item.name === agencyName);
  const archive = useArchiveAgency(agency);

  const hasCpns = useMemo(() => currentRows.some(isCpns), [currentRows]);
  const rows = useMemo(
    () => (onlyCpns && hasCpns ? currentRows.filter(isCpns) : currentRows),
    [currentRows, onlyCpns, hasCpns]
  );
  const currentNames = useMemo(
    () => [...new Set(rows.map((item) => clean(item.instansi)).filter(Boolean))].sort(collator.compare),
    [rows]
  );

  const sameName = currentNames.find((name) => normalize(name) === normalize(agencyName));
  const currentName = manual.archive === agencyName && manual.name ? manual.name : sameName;
  const currentAgencyRows = useMemo(
    () => rows.filter((item) => normalize(item.instansi) === normalize(currentName)),
    [rows, currentName]
  );

  // Fokus hanya berlaku selama instansinya belum diganti.
  const activeFocus = focus && focus.archive === agencyName && focus.current === currentName
    ? focus
    : null;

  const renderResult = () => {
    if (!agency) {
      return <div className="no-results page-gap"><h3>Pilih instansi untuk dibandingkan</h3></div>;
    }
    if (archive.loading || archive.error) {
      return <div className="page-gap"><ArchiveStatus loading={archive.loading} error={archive.error} /></div>;
    }
    if (loading || !currentName || currentAgencyRows.length === 0) {
      let message = `Instansi dengan nama yang sama tidak ditemukan di data ${TARGET_YEAR}. Pilih secara manual.`;
      if (loading) message = `Memuat data ${TARGET_YEAR}...`;
      else if (rows.length === 0) message = error || `Data ${TARGET_YEAR} belum tersedia.`;
      return <div className="no-results page-gap"><p>{message}</p></div>;
    }
    if (!archive.data) return null;

    return (
      <CompareResult
        key={`${agencyName}|${currentName}`}
        oldRows={archive.data}
        newRows={currentAgencyRows}
        focus={activeFocus}
        onClearFocus={onClearFocus}
        onBack={onBack}
      />
    );
  };

  return (
    <>
      <section className="search-panel">
        <div className="compare-selects">
          <AgencySelect
            id="compare-archive"
            label={`Instansi ${ARCHIVE_YEAR}`}
            names={agencies.map((item) => item.name)}
            value={agencyName}
            onChange={onAgencyChange}
          />
          <AgencySelect
            key={`${agencyName}|${currentName}|${currentNames.length}`}
            id="compare-current"
            label={`Instansi ${TARGET_YEAR}`}
            names={currentNames}
            value={currentName}
            onChange={(name) => setManual({ archive: agencyName, name })}
          />
        </div>
        {hasCpns && (
          <label className="check-option">
            <input type="checkbox" checked={onlyCpns} onChange={(event) => setOnlyCpns(event.target.checked)} />
            Bandingkan hanya formasi CPNS {TARGET_YEAR}
          </label>
        )}
        <p className="panel-note">
          Jabatan dicocokkan berdasarkan nama yang sama persis. Jabatan yang berganti nama akan
          tampil terpisah.
        </p>
      </section>
      {renderResult()}
    </>
  );
}
