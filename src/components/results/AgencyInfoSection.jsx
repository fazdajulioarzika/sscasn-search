import { ExternalLink, Landmark } from "lucide-react";
import { AGENCY_INFO_URL } from "../../constants/config";
import { useJson } from "../../hooks/useJson";
import { formatNumber } from "../../utils/format";
import { normalize } from "../../utils/text";
import DetailSection from "./DetailSection";
import "./agency-info.css";

const TEXT_FIELDS = [
  ["usia_ringkas", "Batas usia"],
  ["ipk_minimal", "IPK atau nilai minimal"],
  ["akreditasi", "Akreditasi"],
  ["syarat_bahasa", "Syarat bahasa"],
  ["syarat_fisik_khusus", "Syarat fisik dan kesehatan"],
  ["ikatan_dinas", "Penempatan dan ikatan dinas"],
  ["tahapan_skb", "Tahapan SKB"],
  ["catatan_penting", "Catatan penting"]
];

const getJson = (json) => json;

function BulletList({ title, items }) {
  if (!items.length) return null;
  return (
    <div className="agency-block">
      <h4>{title}</h4>
      <ul>{items.map((text) => <li key={text}>{text}</li>)}</ul>
    </div>
  );
}

// Ketentuan umum instansi, berlaku untuk formasi 2026.
export default function AgencyInfoSection({ item }) {
  const { data } = useJson(item.arsip ? null : AGENCY_INFO_URL, getJson);
  const info = data?.agencies?.[normalize(item.instansi)];
  if (!info) return null;

  const path = normalize(item.jenis_formasi);
  const special = Object.entries(info.berkas_khusus_jalur ?? {})
    .filter(([name]) => normalize(name) === path)
    .flatMap(([, value]) => value);

  return (
    <DetailSection Icon={Landmark} title="Ketentuan dari instansi">
      <p className="agency-warning">
        Ringkasan pihak ketiga dari pengumuman instansi, bisa keliru atau sudah berubah.
        Pastikan lewat pengumuman resmi sebelum mendaftar.
      </p>
      {info.pelamar != null && (
        <p>
          Pelamar sampai {data.applicants?.asOf}: <strong>{formatNumber(info.pelamar)}</strong>,
          sudah submit <strong>{formatNumber(info.submit)}</strong> (rekap resmi BKN per instansi, bukan per formasi).
        </p>
      )}
      {info.tukin_max > 0 && (
        <p>
          Tunjangan kinerja acuan: <strong>Rp{formatNumber(info.tukin_min)} sampai Rp{formatNumber(info.tukin_max)}</strong>
          {info.tukin_sumber ? ` (${info.tukin_sumber})` : ""}. Angka simulasi, bukan penghasilan pasti.
        </p>
      )}
      {info.jadwal_pendaftaran && <p>Pendaftaran: <strong>{info.jadwal_pendaftaran}</strong></p>}
      {info.nomor_pengumuman && <p>{info.nomor_pengumuman}</p>}
      {info.portal_resmi && (
        <a className="agency-link" href={info.portal_resmi} target="_blank" rel="noreferrer">
          <ExternalLink size={14} /> Buka portal resmi instansi
        </a>
      )}

      <details className="agency-details">
        <summary>Lihat jadwal, syarat, dan berkas</summary>
        {info.jadwal_ringkas?.length > 0 && (
          <div className="agency-block">
            <h4>Jadwal</h4>
            <dl className="agency-schedule">
              {info.jadwal_ringkas.map((step) => (
                <div key={step.tahap}>
                  <dt>{step.tahap}</dt>
                  <dd>{step.tanggal}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        {TEXT_FIELDS.filter(([key]) => info[key]).map(([key, title]) => (
          <div key={key} className="agency-block">
            <h4>{title}</h4>
            <p>{info[key]}</p>
          </div>
        ))}
        <BulletList title="Berkas wajib" items={info.berkas_wajib ?? []} />
        <BulletList title={`Berkas tambahan ${item.jenis_formasi}`} items={special} />
      </details>
    </DetailSection>
  );
}
