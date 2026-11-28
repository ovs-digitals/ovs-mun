import { Link } from "react-router-dom";
import { FEES, SITE, pkr } from "../data/site";

export default function Fees() {
  const ind = FEES.individual;
  const del = FEES.delegation;
  const { delegate, delegationMin, delegationMax } = SITE.fees;
  const sizes = [];
  for (let n = delegationMin; n <= delegationMax; n++) sizes.push(n);

  return (
    <section className="block" id="fees">
      <div className="container">
        <div className="section-head center reveal">
          <span className="kicker">{FEES.heading}</span>
          <h2>{FEES.title[0]}<span className="grad-text">{FEES.title[1]}</span></h2>
        </div>
        <div className="fee-pair">
          <div className="fee-card featured reveal">
            <span className="label">{del.label}</span>
            <h3>{del.title} <span className="fee-badge">{del.badge}</span></h3>
            <div className="price">{pkr(delegate)} <small>per delegate</small></div>
            <div className="fee-totals" aria-label="Delegation totals">
              {sizes.map((n) => (
                <div key={n}><b>{(n * delegate).toLocaleString("en-US")}</b><span>{n} delegates</span></div>
              ))}
            </div>
            <ul>{del.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <Link className="btn btn-primary" to="/register?type=delegation">Register a delegation <span className="arrow">→</span></Link>
          </div>
          <div className="fee-card reveal">
            <span className="label">{ind.label}</span>
            <h3>{ind.title}</h3>
            <div className="price">{pkr(SITE.fees.individual)} <small>per person</small></div>
            <ul>{ind.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <Link className="btn btn-ghost" to="/register?type=individual">Register as an individual delegate <span className="arrow">→</span></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
