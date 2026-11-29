import { Database, GraduationCap, MapPin, Users } from "lucide-react";
import { TARGET_EVENT } from "../../constants/config";

const HIGHLIGHTS = [
  { className: "art-card-one", Icon: Users, label: "Formasi", value: "CASN", size: 20 },
  { className: "art-card-two", Icon: GraduationCap, label: "Kualifikasi", value: "Pendidikan", size: 22 },
  { className: "art-card-three", Icon: MapPin, label: "Lokasi", value: "Indonesia", size: 20 }
];

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow hero-eyebrow">
          <Database size={14} /> {TARGET_EVENT.toUpperCase()}
        </span>
        <h1>Temukan formasi<br /><span>yang tepat untukmu.</span></h1>
        <p>
          Cari formasi {TARGET_EVENT} berdasarkan instansi, jabatan, lokasi, jenis formasi,
          dan kualifikasi pendidikan.
        </p>
      </div>
      <div className="hero-art">
        <div className="art-circle" />
        {HIGHLIGHTS.map(({ className, Icon, label, value, size }) => (
          <div key={label} className={`art-card ${className}`}>
            <Icon size={size} />
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
