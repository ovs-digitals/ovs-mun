import { Link } from "react-router-dom";
import { FEES, SITE, pkr } from "../data/site";

export default function Fees() {
  const f = FEES.individual;
  return (
    <section className="block" id="fees">
      <div className="container">
        <div className="section-head center reveal">
          <span className="kicker">{FEES.heading}</span>
          <h2>{FEES.title[0]}<span className="grad-text">{FEES.title[1]}</span></h2>
        </div>
        <div className="fee-single">
          <div className="fee-card featured reveal">
            <span className="label">{f.label}</span>
            <h3>{f.title}</h3>
            <div className="price">{pkr(SITE.fees.individual)} <small>no delegation fee</small></div>
            <ul>{f.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <Link className="btn btn-primary" to="/register">Register as an individual delegate <span className="arrow">→</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
