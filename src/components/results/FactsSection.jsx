import { ListChecks } from "lucide-react";
import { educationRank } from "../../utils/education";
import { englishStatus, specialCategory } from "../../utils/advancedFilter";
import { ENGLISH_LABELS } from "../../utils/badges";
import { competitionScore } from "../../utils/competitionScore";
import { formatRatio } from "../../utils/format";
import DetailSection from "./DetailSection";
import "./badges.css";

const SPECIAL_TEXT = {
  umum: "Formasi umum",
  disabilitas: "Penyandang disabilitas",
  terbaik: "Lulusan terbaik",
  papua: "Putra/putri Papua"
};

// Ringkasan sesuai filter lanjutan: jenis khusus, tes Inggris, dan perkiraan rasio.
export default function FactsSection({ item }) {
  if (item.arsip) return null;
  const score = competitionScore(item);
  const qualifications = educationRank(item.nama_pendidikan);

  return (
    <DetailSection Icon={ListChecks} title="Ringkasan kriteria">
      <dl className="facts-list">
        <div><dt>Kategori formasi</dt><dd>{SPECIAL_TEXT[specialCategory(item)]}</dd></div>
        <div><dt>Tes bahasa Inggris</dt><dd>{ENGLISH_LABELS[englishStatus(item)]}</dd></div>
        {score !== null && (
          <div>
            <dt>Perkiraan kualifikasi per kuota</dt>
            <dd>{formatRatio(score)} ({qualifications} kualifikasi, {item.jumlah} kuota)</dd>
          </div>
        )}
      </dl>
      <p className="selection-text" style={{ marginTop: 8, fontSize: 11 }}>
        Tes Inggris dibaca dari teks persyaratan. Rasio kualifikasi per kuota hanya perkiraan:
        semakin kecil, semakin sedikit kualifikasi pendidikan yang bersaing untuk tiap kursi,
        bukan jumlah pelamar sebenarnya.
      </p>
    </DetailSection>
  );
}
