import { ARCHIVE_YEAR } from "../../constants/config";
import { useArchiveAgency } from "../../hooks/useArchive";
import { formatNumber } from "../../utils/format";
import FormasiExplorer from "../FormasiExplorer";
import AgencySelect from "./AgencySelect";
import ArchiveStatus from "./ArchiveStatus";

export default function ArchivePage({ agencies, agencyName, onAgencyChange }) {
  const agency = agencies.find((item) => item.name === agencyName);
  const { data, loading, error } = useArchiveAgency(agency);

  return (
    <>
      <section className="search-panel">
        <AgencySelect
          id="archive-agency"
          label={`Instansi ${ARCHIVE_YEAR} (${formatNumber(agencies.length)} tersedia)`}
          names={agencies.map((item) => item.name)}
          value={agencyName}
          onChange={onAgencyChange}
        />
        {agency && (
          <p className="panel-note">
            {formatNumber(agency.formations)} formasi, {formatNumber(agency.total)} kebutuhan
            {agency.applicants != null && `, ${formatNumber(agency.applicants)} pelamar`}.
            {agency.scored > 0 && (
              ` Nilai SKD tersedia untuk ${formatNumber(agency.scored)} dari ${formatNumber(agency.formations)} formasi.`
            )}
          </p>
        )}
      </section>

      {!agency && (
        <div className="no-results page-gap">
          <h3>Pilih instansi dulu</h3>
          <p>Data {ARCHIVE_YEAR} dimuat per instansi agar web tetap ringan.</p>
        </div>
      )}
      {agency && (loading || error) && (
        <div className="page-gap"><ArchiveStatus loading={loading} error={error} /></div>
      )}
      {agency && data && (
        <FormasiExplorer
          key={agency.file}
          rows={data}
          note={`Arsip CPNS ${ARCHIVE_YEAR}. Pendaftaran sudah selesai.`}
        />
      )}
    </>
  );
}
