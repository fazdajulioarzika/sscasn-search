import {
  ArrowLeftRight, BriefcaseBusiness, CalendarDays, GraduationCap, MapPin, Users, Wallet
} from "lucide-react";
import { ARCHIVE_YEAR } from "../../constants/config";
import { listEducation } from "../../utils/education";
import { eventLabel } from "../../utils/event";
import { formatAge, formatNumber, formatSalary } from "../../utils/format";
import { listRequirements } from "../../utils/requirements";
import { clean } from "../../utils/text";
import AgencyInfoSection from "./AgencyInfoSection";
import BandingSection from "./BandingSection";
import CompetitionSection from "./CompetitionSection";
import DetailSection from "./DetailSection";
import FactsSection from "./FactsSection";
import EducationList from "./EducationList";
import SavedSection from "./SavedSection";
import RequirementList from "./RequirementList";
import ScoreSection from "./ScoreSection";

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

export default function DetailContent({ item, onCompare }) {
  const education = listEducation(item.nama_pendidikan);
  const requirements = listRequirements(item);

  return (
    <>
      <div className="detail-stats">
        <Stat Icon={Users} label="Kebutuhan" value={`${formatNumber(item.jumlah)} orang`} />
        <Stat Icon={CalendarDays} label="Rentang usia" value={formatAge(item)} />
        <Stat Icon={Wallet} label="Penghasilan" value={formatSalary(item)} />
        <Stat Icon={GraduationCap} label="Jenis formasi" value={clean(item.jenis_formasi) || "—"} />
      </div>

      {onCompare && (
        <button type="button" className="detail-compare" onClick={onCompare}>
          <ArrowLeftRight size={16} /> Bandingkan dengan formasi {ARCHIVE_YEAR}
        </button>
      )}

      {item.sumber_pengumuman && (
        <p className="source-note">
          Formasi ini diambil dari dokumen pengumuman instansi, bukan dari data portal BKN.
          Rentang usia dan daftar persyaratan per formasi tidak dicantumkan.
          Sumber: {item.sumber_pengumuman}.
        </p>
      )}

      <SavedSection item={item} />
      <CompetitionSection item={item} />
      <ScoreSection item={item} />

      {/* Dua kolom di desktop jika ada persyaratan. */}
      <div className={requirements.length > 0 ? "detail-columns" : undefined}>
        <div>
          <DetailSection Icon={MapPin} title="Lokasi penempatan">
            <p>{clean(item.lokasi_formasi) || "Tidak dicantumkan"}</p>
          </DetailSection>
          {education.length > 0 && <EducationList items={education} />}
          {clean(item.jobdesc) && (
            <DetailSection Icon={BriefcaseBusiness} title="Deskripsi pekerjaan">
              <p className="preserve">{item.jobdesc}</p>
            </DetailSection>
          )}
        </div>
        {requirements.length > 0 && (
          <div>
            <RequirementList items={requirements} />
          </div>
        )}
      </div>

      <FactsSection item={item} />
      <BandingSection item={item} />
      <AgencyInfoSection item={item} />

      <div className="detail-meta">
        <span>{eventLabel(item)}</span>
        <span>{clean(item.jenis_pengadaan)}</span>
        {item.boleh_disabilitas && <span>Terbuka untuk penyandang disabilitas</span>}
      </div>
    </>
  );
}
