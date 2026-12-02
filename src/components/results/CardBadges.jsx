import { useSelectionData } from "../../hooks/SelectionContext";
import { cardBadges } from "../../utils/badges";
import "./badges.css";

export default function CardBadges({ item }) {
  const badges = cardBadges(item, useSelectionData());
  if (badges.length === 0) return null;
  return (
    <div className="card-badges">
      {badges.map((badge) => (
        <span key={badge.key} className={`badge badge-${badge.tone}`}>{badge.label}</span>
      ))}
    </div>
  );
}
