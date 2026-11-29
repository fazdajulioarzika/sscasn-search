export default function DetailSection({ Icon, title, badge, children }) {
  return (
    <section className="detail-section">
      <h3>
        <Icon size={16} /> {title}
        {badge && <span className="section-badge">{badge}</span>}
      </h3>
      {children}
    </section>
  );
}
