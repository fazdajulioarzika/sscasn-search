import { ARCHIVE_YEAR, TARGET_YEAR } from "../../constants/config";
import { getRatio } from "../../utils/competition";
import { formatNumber, formatRatio } from "../../utils/format";

export const STATUS_LABELS = {
  up: "Naik",
  down: "Turun",
  same: "Tetap",
  new: `Hanya di ${TARGET_YEAR}`,
  gone: `Hanya di ${ARCHIVE_YEAR}`
};

export const formatDifference = (value) => `${value > 0 ? "+" : ""}${formatNumber(value)}`;

const show = (value) => (value === undefined || value === null ? "—" : formatNumber(value));

export const getOldRatio = (row) => (
  row.before ? getRatio(row.before.applicants, row.before.applicantSeats) : null
);

export default function CompareTable({ rows, showApplicants }) {
  return (
    <div className="table-wrap">
      <table className={`compare-table${showApplicants ? " with-applicants" : ""}`}>
        <thead>
          <tr>
            <th rowSpan={2}>Jabatan</th>
            <th colSpan={3}>Kebutuhan</th>
            <th colSpan={2}>Kualifikasi pendidikan</th>
            <th colSpan={2}>Penghasilan maks. (Rp)</th>
            {showApplicants && <th colSpan={2}>Persaingan {ARCHIVE_YEAR}</th>}
            <th rowSpan={2}>Status</th>
          </tr>
          <tr>
            <th>{ARCHIVE_YEAR}</th>
            <th>{TARGET_YEAR}</th>
            <th>Selisih</th>
            <th>{ARCHIVE_YEAR}</th>
            <th>{TARGET_YEAR}</th>
            <th>{ARCHIVE_YEAR}</th>
            <th>{TARGET_YEAR}</th>
            {showApplicants && (
              <>
                <th>Pelamar</th>
                <th>Per kursi</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const { key, name, before, after, difference, status } = row;
            return (
              <tr key={key}>
                <th scope="row">{name}</th>
                <td>{show(before?.total)}</td>
                <td>{show(after?.total)}</td>
                <td>{formatDifference(difference)}</td>
                <td>{show(before?.majors.size)}</td>
                <td>{show(after?.majors.size)}</td>
                <td>{show(before?.salary)}</td>
                <td>{show(after?.salary)}</td>
                {showApplicants && (
                  <>
                    <td>{show(before?.applicants)}</td>
                    <td>{formatRatio(getOldRatio(row))}</td>
                  </>
                )}
                <td><span className={`status-tag status-${status}`}>{STATUS_LABELS[status]}</span></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
