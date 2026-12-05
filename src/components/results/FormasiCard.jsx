import { ArrowLeftRight, GraduationCap, ListChecks, MapPin, Wallet } from "lucide-react";
import { useSaved } from "../../hooks/SavedContext";
import { statusLabel } from "../../utils/saved";
import SaveButton from "../saved/SaveButton";
import { ARCHIVE_YEAR } from "../../constants/config";
import { specialLabel } from "../../utils/badges";
import { listEducation, summarizeEducation } from "../../utils/education";
import { eventLabel } from "../../utils/event";
import { formatNumber, formatSalary } from "../../utils/format";
import { listRequirements } from "../../utils/requirements";
import { clean } from "../../utils/text";
import CardBadges from "./CardBadges";
import CardBanding from "./CardBanding";
import CardCompetition from "./CardCompetition";
import CardScore from "./CardScore";
import "./agency-info.css";

export default function FormasiCard({ item, onClick, hasCompare }) {
  const education = listEducation(item.nama_pendidikan);
  const requirements = listRequirements(item);
  const archived = Boolean(item.arsip);
  const special = specialLabel(item);
  const entry = useSaved().saved[item.id];

  return (
    <div className="card-wrap">
    <button type="button" className="formasi-card" aria-haspopup="dialog" onClick={onClick}>
      <div className="card-topline">
        {/* Semua formasi 2026 satu event, jadi nama event hanya perlu untuk data arsip. */}
        {archived && <span className="event-tag">{eventLabel(item)}</span>}
        <span className="type-tag">{clean(item.jenis_pengadaan) || "Formasi"}</span>
        {special && <span className="event-tag special-tag">{special}</span>}
        {entry && !archived && <span className="event-tag status-tag">{statusLabel(entry.status)}</span>}
      </div>
      <h3>{clean(item.nama_jabatan) || "Jabatan tidak tersedia"}</h3>
      <p className="agency">{clean(item.instansi) || "Instansi tidak tersedia"}</p>
      {item.sumber_pengumuman && <span className="source-tag">Dari pengumuman instansi</span>}
      <div className="card-location">
        <MapPin size={15} />
        {clean(item.lokasi_formasi) || "Lokasi tidak dicantumkan"}
      </div>
      <div className="card-bottom">
        {archived && <span>{clean(item.jenis_formasi) || "Jenis formasi —"}</span>}
        <strong>{formatNumber(item.jumlah)} <small>kebutuhan</small></strong>
      </div>
      <div className="card-salary">
        <Wallet size={14} />
        {formatSalary(item, "Penghasilan tidak dicantumkan")}
      </div>
      <CardBadges item={item} />
      <CardBanding item={item} />
      <CardCompetition item={item} />
      <CardScore item={item} />
      {(education.length > 0 || requirements.length > 0) && (
        <div className="card-counts">
          {education.length > 0 && (
            <span><GraduationCap size={13} /> {summarizeEducation(education)}</span>
          )}
          {requirements.length > 0 && (
            <span><ListChecks size={13} /> {requirements.length} persyaratan</span>
          )}
        </div>
      )}
      {entry?.note && <span className="card-note">{entry.note}</span>}
      {hasCompare && (
        <span className="card-compare-label">
          <ArrowLeftRight size={13} /> Ada perbandingan dengan {ARCHIVE_YEAR}
        </span>
      )}
    </button>
    <SaveButton item={item} className="card-save" />
    </div>
  );
}
