import { Link } from "react-router-dom";
import { SITE } from "../data/site";

export default function Logo() {
  return (
    <Link className="logo" to="/" aria-label={`${SITE.name} home`}>
      <span className="logo-box">{SITE.logo ? <img src={SITE.logo} alt="" /> : SITE.nameMain}</span>
      <span className="logo-text">
        <b>
          {SITE.nameMain} <span>{SITE.nameAccent}</span>
        </b>
        <small>{SITE.school.toUpperCase()}</small>
      </span>
    </Link>
  );
}
