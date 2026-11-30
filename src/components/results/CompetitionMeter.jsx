// Batang persentase. Lebar minimum agar warna tetap terlihat saat nilainya sangat kecil.
export default function CompetitionMeter({ percent }) {
  const width = percent === null ? 0 : Math.max(percent, 3);

  return (
    <span className="meter" aria-hidden="true">
      <span style={{ width: `${width}%` }} />
    </span>
  );
}
