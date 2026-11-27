import { Link } from "react-router-dom";
import { SITE } from "../data/site";
import Logo from "./Logo";

export default function Footer() {
  const words = "DIPLOMACY · LEADERSHIP · DISCUSSION · IMPACT · ";
  return (
    <footer>
      <div className="marquee-words" aria-hidden="true"><div>{words.repeat(6)}</div></div>
      <div className="container">
        <div className="foot">
          <div className="brand">
            <Logo />
            <p>Virtual · {SITE.dates}</p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/register">Register</Link></li>
              <li><Link to="/admin">Admin login</Link></li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
              <li><a href={`https://wa.me/${SITE.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">WhatsApp {SITE.whatsapp}</a></li>
              <li><a href={`https://instagram.com/${SITE.instagram.replace("@", "")}`} target="_blank" rel="noreferrer">Instagram {SITE.instagram}</a></li>
              <li>{SITE.school}</li>
            </ul>
          </div>
        </div>
        <div className="copy">
          <span>© 2026 {SITE.name.replace(/ '26$/, "").toUpperCase()} · {SITE.school.toUpperCase()}</span>
          <span>DIPLOMACY · LEADERSHIP · DISCUSSION · IMPACT</span>
        </div>
      </div>
    </footer>
  );
}
