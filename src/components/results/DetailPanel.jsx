import { BriefcaseBusiness, CalendarDays, GraduationCap, MapPin, Users, Wallet, X } from "lucide-react";
import { eventLabel } from "../../utils/event";
import { formatNumber, formatSalary } from "../../utils/format";
import { clean } from "../../utils/text";

function Stat({ Icon, label, value }) {
  return (
    <div className="stat">
      <span className="stat-icon"><Icon size={17} /></span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function Section({ Icon, title, children }) {
  return (
    <section className="detail-section">
      <h3><Icon size={16} /> {title}</h3>
      {children}
    </section>
  );
}

function EmptyDetail() {
  return (
    <div className="detail-empty">
      <div className="empty-icon"><BriefcaseBusiness size={25} /></div>
      <h3>Pilih salah satu formasi</h3>
      <p>Informasi lengkap formasi akan ditampilkan di sini.</p>
    </div>
  );
}

export default function DetailPanel({ item, onClose }) {
  if (!item) return <EmptyDetail />;

  return (
    <div className="detail-content">
      <div className="detail-heading">
        <div>
          <span className="eyebrow">DETAIL FORMASI</span>
          <h2>{clean(item.nama_jabatan)}</h2>
          <p>{clean(item.instansi)}</p>
        </div>
        <button type="button" className="icon-button mobile-close" aria-label="Tutup detail" onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      <div className="detail-stats">
        <Stat Icon={Users} label="Kebutuhan" value={`${formatNumber(item.jumlah)} orang`} />
        <Stat Icon={CalendarDays} label="Rentang usia" value={`${item.usia_min ?? "—"} – ${item.usia_max ?? "—"} tahun`} />
        <Stat Icon={Wallet} label="Penghasilan" value={formatSalary(item)} />
        <Stat Icon={GraduationCap} label="Jenis formasi" value={clean(item.jenis_formasi) || "—"} />
      </div>

      <Section Icon={MapPin} title="Lokasi penempatan">
        <p>{clean(item.lokasi_formasi) || "Tidak dicantumkan"}</p>
      </Section>
      {clean(item.nama_pendidikan) && (
        <Section Icon={GraduationCap} title="Kualifikasi pendidikan">
          <p>{item.nama_pendidikan}</p>
        </Section>
      )}
      {clean(item.jobdesc) && (
        <Section Icon={BriefcaseBusiness} title="Deskripsi pekerjaan">
          <p className="preserve">{item.jobdesc}</p>
        </Section>
      )}

      <div className="detail-meta">
        <span>{eventLabel(item)}</span>
        <span>{clean(item.jenis_pengadaan)}</span>
      </div>
    </div>
  );
}
