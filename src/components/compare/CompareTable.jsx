import { ARCHIVE_YEAR, TARGET_YEAR } from "../../constants/config";
import { formatNumber } from "../../utils/format";

export const STATUS_LABELS = {
  up: "Naik",
  down: "Turun",
  same: "Tetap",
  new: `Hanya di ${TARGET_YEAR}`,
  gone: `Hanya di ${ARCHIVE_YEAR}`
};

export const formatDifference = (value) => `${value > 0 ? "+" : ""}${formatNumber(value)}`;

const show = (value) => (value === undefined || value === null ? "—" : formatNumber(value));

export default function CompareTable({ rows }) {
  return (
    <div className="table-wrap">
      <table className="compare-table">
        <thead>
          <tr>
            <th rowSpan={2}>Jabatan</th>
            <th colSpan={3}>Kebutuhan</th>
            <th colSpan={2}>Jumlah prodi</th>
            <th colSpan={2}>Penghasilan maks. (Rp)</th>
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
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, name, before, after, difference, status }) => (
            <tr key={key}>
              <th scope="row">{name}</th>
              <td>{show(before?.total)}</td>
              <td>{show(after?.total)}</td>
              <td>{formatDifference(difference)}</td>
              <td>{show(before?.majors.size)}</td>
              <td>{show(after?.majors.size)}</td>
              <td>{show(before?.salary)}</td>
              <td>{show(after?.salary)}</td>
              <td><span className={`status-tag status-${status}`}>{STATUS_LABELS[status]}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
