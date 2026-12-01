import { useMemo, useState } from "react";
import { ARCHIVE_YEAR, TARGET_YEAR } from "../../constants/config";
import { usePagination } from "../../hooks/usePagination";
import { comparePositions } from "../../utils/compare";
import { formatNumber } from "../../utils/format";
import { collator, normalize } from "../../utils/text";
import Pagination from "../results/Pagination";
import CompareFocus from "./CompareFocus";
import CompareScores from "./CompareScores";
import CompareSummary from "./CompareSummary";
import CompareTable, { getOldRatio, STATUS_LABELS } from "./CompareTable";

const byName = (a, b) => collator.compare(a.name, b.name);

// Jabatan tanpa data persaingan selalu di bagian bawah.
const byRatio = (direction) => (a, b) => {
  const first = getOldRatio(a);
  const second = getOldRatio(b);
  if (first === null || second === null) return Number(first === null) - Number(second === null);
  return (first - second) * direction;
};

const SORTS = {
  after: { label: `Kebutuhan ${TARGET_YEAR} terbanyak`, compare: (a, b) => (b.after?.total ?? 0) - (a.after?.total ?? 0) },
  before: { label: `Kebutuhan ${ARCHIVE_YEAR} terbanyak`, compare: (a, b) => (b.before?.total ?? 0) - (a.before?.total ?? 0) },
  up: { label: "Kenaikan terbesar", compare: (a, b) => b.difference - a.difference },
  down: { label: "Penurunan terbesar", compare: (a, b) => a.difference - b.difference },
  loose: { label: `Persaingan ${ARCHIVE_YEAR} paling longgar`, compare: byRatio(1), needsApplicants: true },
  tight: { label: `Persaingan ${ARCHIVE_YEAR} paling ketat`, compare: byRatio(-1), needsApplicants: true },
  name: { label: "Nama jabatan A ke Z", compare: byName }
};

export default function CompareResult({ oldRows, newRows, focus, onClearFocus, onBack }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("after");

  const positions = useMemo(() => comparePositions(oldRows, newRows), [oldRows, newRows]);
  const visible = useMemo(() => {
    const query = normalize(search);
    return positions
      .filter((row) => (!status || row.status === status) && row.key.includes(query))
      .sort((a, b) => SORTS[sort].compare(a, b) || byName(a, b));
  }, [positions, search, status, sort]);
  const pagination = usePagination(visible);
  const showApplicants = positions.some((row) => getOldRatio(row) !== null);
  const focused = focus && positions.find((row) => row.key === focus.position);

  const competitionNote = showApplicants && (
    <p className="panel-note">
      Persaingan dihitung dari pelamar lolos administrasi dibagi kebutuhan {ARCHIVE_YEAR}.
      Ini bukan perkiraan persaingan {TARGET_YEAR}.
    </p>
  );

  // Datang dari tombol Bandingkan: tampilkan satu jabatan saja.
  if (focused) {
    return (
      <section className="results-section">
        <CompareFocus label={focused.name} onBack={onBack} onShowAll={onClearFocus} />
        <CompareSummary positions={[focused]} />
        {competitionNote}
        <CompareTable rows={[focused]} showApplicants={showApplicants} />
        <CompareScores rows={oldRows.filter((row) => normalize(row.nama_jabatan) === focused.key)} />
      </section>
    );
  }

  return (
    <section className="results-section">
      <CompareSummary positions={positions} />

      <div className="compare-toolbar">
        <input
          type="search"
          aria-label="Cari jabatan"
          placeholder="Cari jabatan..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Semua status</option>
          {Object.entries(STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        <select aria-label="Urutkan" value={sort} onChange={(event) => setSort(event.target.value)}>
          {Object.entries(SORTS)
            .filter(([, option]) => showApplicants || !option.needsApplicants)
            .map(([key, option]) => <option key={key} value={key}>{option.label}</option>)}
        </select>
      </div>

      {visible.length === 0 ? (
        <div className="no-results"><h3>Tidak ada jabatan yang cocok</h3></div>
      ) : (
        <>
          <p className="panel-note">{formatNumber(visible.length)} jabatan</p>
          {competitionNote}
          <CompareTable rows={pagination.pageRows} showApplicants={showApplicants} />
          <Pagination {...pagination} onPageChange={pagination.goToPage} />
        </>
      )}
    </section>
  );
}
