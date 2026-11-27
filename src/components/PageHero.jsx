export default function PageHero({ crumb, title, accent, text, center }) {
  return (
    <section className="page-hero" style={center ? { textAlign: "center" } : undefined}>
      <div className="orb orb-1" style={{ opacity: 0.3 }}></div>
      <div className="container">
        {crumb && <div className="crumb fade-up">{crumb}</div>}
        <h1 className="fade-up d1">{title} <span className="grad-text">{accent}</span></h1>
        {text && <p className="fade-up d2" style={center ? { marginInline: "auto" } : undefined}>{text}</p>}
      </div>
    </section>
  );
}
