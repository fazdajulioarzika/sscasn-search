import { History } from "lucide-react";
import { ARCHIVE_YEAR, TARGET_YEAR } from "../../constants/config";
import { formatNumber, formatPercent, formatRatio, formatScore } from "../../utils/format";
import DetailSection from "./DetailSection";
import "./badges.css";

const row = (label, value) => ({ label, value });

// Pembanding resmi formasi 2026 dengan hasil seleksi 2024, dari data MBNug.
export default function BandingSection({ item }) {
  const b = item.banding;
  if (item.arsip || !b) return null;

  const facts = [
    row("Kursi", `${formatNumber(b.kursi)} kursi`),
    row("Pelamar lolos administrasi", `${formatNumber(b.pelamar)} orang`),
    b.rasio != null && row("Pelamar per kursi", formatRatio(b.rasio)),
    b.peluang != null && row("Kebutuhan dari pelamar", formatPercent(b.peluang)),
    b.ketat && row("Tingkat keketatan", b.ketat),
    b.baris > 1 && row("Digabung dari", `${formatNumber(b.baris)} formasi ${ARCHIVE_YEAR}`)
  ].filter(Boolean);

  const hasScores = b.akhirMed != null || b.skdMed != null || b.skbMed != null;
  const scores = [
    b.peserta != null && row("Peserta SKB", `${formatNumber(b.peserta)} orang`),
    b.lulus != null && row("Lulus akhir", `${formatNumber(b.lulus)} orang`),
    b.skdMasukMin != null && row("SKD terendah peserta SKB", formatScore(b.skdMasukMin)),
    b.skdMin != null && row("SKD lulus akhir (terendah / median / tertinggi)",
      `${formatScore(b.skdMin)} / ${formatScore(b.skdMed)} / ${formatScore(b.skdMax)}`),
    b.skbMin != null && row("SKB lulus akhir (terendah / median / tertinggi)",
      `${formatScore(b.skbMin)} / ${formatScore(b.skbMed)} / ${formatScore(b.skbMax)}`),
    b.akhirMin != null && row("Nilai akhir (terendah / median / tertinggi)",
      `${formatScore(b.akhirMin)} / ${formatScore(b.akhirMed)} / ${formatScore(b.akhirMax)}`)
  ].filter(Boolean);

  return (
    <DetailSection Icon={History} title={`Pembanding hasil ${ARCHIVE_YEAR}`}>
      {b.label && <p className="selection-text"><strong>{b.label}</strong></p>}
      <dl className="facts-list">
        {facts.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      {hasScores && (
        <dl className="facts-list" style={{ marginTop: 10 }}>
          {scores.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      )}
      <p className="selection-text" style={{ marginTop: 8, fontSize: 11 }}>
        Dicocokkan otomatis oleh MBNug dengan formasi {ARCHIVE_YEAR}, jadi bukan angka formasi {TARGET_YEAR}{" "}
        dan bukan ambang kelulusan.{b.sumber ? ` Sumber nilai: ${b.sumber}.` : ""}
      </p>
    </DetailSection>
  );
}
