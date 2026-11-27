import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import { SITE } from "../data/site";

export default function Status() {
  return (
    <>
      <PageHero center crumb={<>Not registered yet? <Link to="/register">Register</Link></>} title="Registration" accent="updates" text="" />
      <div className="narrow">
        <div className="panel fade-up d2 status-message">
          <p>{SITE.confirmationMessage}</p>
          <p className="note" style={{ marginTop: 14 }}>Questions? Email <a href={`mailto:${SITE.email}`} style={{ color: "var(--gold)" }}>{SITE.email}</a>.</p>
        </div>
      </div>
    </>
  );
}
