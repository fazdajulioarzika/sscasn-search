import { useState } from "react";
import { GraduationCap } from "lucide-react";
import { summarizeEducation } from "../../utils/education";
import DetailSection from "./DetailSection";

const PREVIEW_COUNT = 10;

export default function EducationList({ items }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? items : items.slice(0, PREVIEW_COUNT);

  return (
    <DetailSection Icon={GraduationCap} title="Kualifikasi pendidikan" badge={summarizeEducation(items)}>
      <ol className="education-list">
        {visible.map((name) => <li key={name}>{name}</li>)}
      </ol>
      {items.length > PREVIEW_COUNT && (
        <button type="button" className="text-button" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Tampilkan lebih sedikit" : `Tampilkan semua (${items.length} kualifikasi pendidikan)`}
        </button>
      )}
    </DetailSection>
  );
}
