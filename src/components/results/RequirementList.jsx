import { CircleCheck, ListChecks } from "lucide-react";
import DetailSection from "./DetailSection";
import RichText from "./RichText";

function RequirementBadge({ requirement }) {
  const forFormation = requirement.jenis_formasi_id && requirement.jenis_formasi_nama;
  if (!forFormation && Number(requirement.mandatory) !== 1) return null;

  return (
    <span className="requirement-badge">
      <CircleCheck size={12} />
      {forFormation
        ? `Wajib bagi pelamar formasi ${requirement.jenis_formasi_nama}`
        : requirement.wajib_label ?? "Wajib"}
    </span>
  );
}

export default function RequirementList({ items }) {
  return (
    <DetailSection Icon={ListChecks} title="Persyaratan administrasi" badge={`${items.length} dokumen`}>
      <ol className="requirement-list">
        {items.map((requirement, index) => (
          <li key={`${requirement.id}-${index}`}>
            <span className="requirement-number">{index + 1}</span>
            <div>
              <RichText html={requirement.nama} />
              <RequirementBadge requirement={requirement} />
            </div>
          </li>
        ))}
      </ol>
    </DetailSection>
  );
}
