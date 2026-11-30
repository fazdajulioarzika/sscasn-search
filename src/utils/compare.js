import { hasApplicants } from "./competition";
import { listEducation } from "./education";
import { clean, normalize, toPositiveNumber } from "./text";

// Gabungkan formasi dengan nama jabatan yang sama.
function summarizeByPosition(rows) {
  const positions = new Map();

  for (const item of rows) {
    const key = normalize(item.nama_jabatan);
    if (!key) continue;
    if (!positions.has(key)) {
      positions.set(key, {
        name: clean(item.nama_jabatan), total: 0, majors: new Set(), salary: null,
        applicants: null, applicantSeats: 0
      });
    }
    const summary = positions.get(key);
    summary.total += Number(item.jumlah) || 0;
    if (hasApplicants(item)) {
      summary.applicants = (summary.applicants ?? 0) + item.pelamar;
      // Hanya kursi yang punya data pelamar yang dipakai sebagai pembagi.
      summary.applicantSeats += Number(item.jumlah) || 0;
    }
    listEducation(item.nama_pendidikan).forEach((major) => summary.majors.add(normalize(major)));
    const salary = toPositiveNumber(item.penghasilan_max) ?? toPositiveNumber(item.penghasilan_min);
    if (salary !== null) summary.salary = Math.max(summary.salary ?? 0, salary);
  }

  return positions;
}

function getStatus(before, after) {
  if (!before) return "new";
  if (!after) return "gone";
  if (after.total > before.total) return "up";
  if (after.total < before.total) return "down";
  return "same";
}

export function comparePositions(oldRows, newRows) {
  const before = summarizeByPosition(oldRows);
  const after = summarizeByPosition(newRows);

  return [...new Set([...before.keys(), ...after.keys()])].map((key) => {
    const previous = before.get(key);
    const current = after.get(key);
    return {
      key,
      name: (current ?? previous).name,
      before: previous,
      after: current,
      difference: (current?.total ?? 0) - (previous?.total ?? 0),
      status: getStatus(previous, current)
    };
  });
}
