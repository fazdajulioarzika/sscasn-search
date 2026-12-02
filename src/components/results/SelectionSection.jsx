import { ExternalLink, ListOrdered } from "lucide-react";
import { useSelectionData } from "../../hooks/SelectionContext";
import { selectionFor } from "../../utils/selection";
import { clean } from "../../utils/text";
import DetailSection from "./DetailSection";
import "./badges.css";

const isOfficialLink = (url) => /^https?:\/\//i.test(clean(url));

function SourceLink({ url, children }) {
  if (!isOfficialLink(url)) return null;
  return (
    <a className="agency-link" href={url} target="_blank" rel="noreferrer noopener">
      <ExternalLink size={13} /> {children}
    </a>
  );
}

// Tahapan seleksi CPNS dari ringkasan pengumuman instansi (pihak ketiga).
export default function SelectionSection({ item }) {
  const data = useSelectionData();
  if (item.arsip || clean(item.jenis_pengadaan).toUpperCase() !== "CPNS" || !data) return null;

  const selection = selectionFor(item, data);

  return (
    <DetailSection Icon={ListOrdered} title="Tahapan seleksi CPNS">
      <p className="selection-steps">Seleksi administrasi → SKD → SKB</p>
      {selection ? (
        <>
          <p className="selection-text">{selection.description}</p>
          {selection.needsReview && (
            <p className="selection-warning">
              Cek lagi ke sumber: rincian tes instansi ini belum terverifikasi atau bersumber dari
              salinan pengumuman.
            </p>
          )}
          <div className="selection-links">
            <SourceLink url={selection.source}>
              {selection.copy ? "Salinan pengumuman atau paparan" : "Sumber resmi"}
            </SourceLink>
            <SourceLink url={selection.extraSource}>Sumber pendamping</SourceLink>
          </div>
        </>
      ) : (
        <>
          <p className="selection-warning">
            Rincian SKB instansi ini belum ada di ringkasan. Alur di atas adalah alur umum CPNS;
            cek pengumuman instansi untuk tes yang berlaku.
          </p>
          <SourceLink url={data.nasional}>Pengumuman BKN</SourceLink>
        </>
      )}
      <p className="selection-text" style={{ marginTop: 8, fontSize: 11 }}>
        Ringkasan dari komunitas (khaaalila/formasi-cpns-2026), bukan dari BKN.
      </p>
    </DetailSection>
  );
}
