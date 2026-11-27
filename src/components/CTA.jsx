import { Link } from "react-router-dom";

export default function CTA() {
  return (
    <section className="cta">
      <div className="glow"></div>
      <div className="container reveal">
        <h2>Better dialogue.<br /><span className="grad-text">Bigger perspectives.</span></h2>
        <p>Seats are allocated after verification. Register early to get your preferred portfolio.</p>
        <Link className="btn-gold-sq" to="/register">Claim your seat <span className="arrow">↗</span></Link>
      </div>
    </section>
  );
}
