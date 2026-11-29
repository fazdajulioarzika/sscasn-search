import { BriefcaseBusiness, RefreshCw } from "lucide-react";

export default function Topbar({ loading, onRefresh }) {
  return (
    <header className="topbar">
      <a className="brand" href="#">
        <span className="brand-mark"><BriefcaseBusiness size={20} /></span>
        <span>Formasi<span className="brand-light">Finder</span></span>
      </a>
      <div className="topbar-right">
        <span className="live-dot" />
        <span>Data dari API BKN</span>
        <button type="button" className="refresh-button" onClick={onRefresh} disabled={loading}>
          <RefreshCw size={15} /> Perbarui
        </button>
      </div>
    </header>
  );
}
