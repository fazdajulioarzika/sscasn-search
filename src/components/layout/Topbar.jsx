import { BriefcaseBusiness, RefreshCw } from "lucide-react";
import ViewTabs from "./ViewTabs";
import "./layout.css";

export default function Topbar({ loading, onRefresh, view, onViewChange }) {
  return (
    <header className="topbar">
      <a className="brand" href="#">
        <span className="brand-mark">
          <BriefcaseBusiness size={20} />
        </span>
        <span>
          Formasi<span className="brand-light">Finder</span>
        </span>
      </a>
      <ViewTabs active={view} onChange={onViewChange} />
      <div className="topbar-right">
        <span className="live-dot" />
        <span>Data dari BKN</span>
        <button
          type="button"
          className="refresh-button"
          onClick={onRefresh}
          disabled={loading}
        >
          <RefreshCw size={15} /> Perbarui
        </button>
      </div>
    </header>
  );
}
