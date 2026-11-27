import { Link } from "react-router-dom";
import { HERO, SITE } from "../data/site";
import HeroCanvas from "./HeroCanvas";
import useCountdown from "../hooks/useCountdown";

const pad = (n) => String(n).padStart(2, "0");

export default function Hero() {
  const t = useCountdown(SITE.start);
  return (
    <section className="hero" id="hero">
      <HeroCanvas />
      <div className="container hero-grid">
        <div>
          <span className="hero-eyebrow fade-up"><i></i>{HERO.eyebrow}</span>
          <h1 className="mega">
            {HERO.lines.map((line, i) => (
              <span className="line" key={i}>
                <span>
                  {line.map((part, j) => (
                    <span key={j} className={part.c || ""}>{part.t}</span>
                  ))}
                </span>
              </span>
            ))}
          </h1>
          <p className="lead fade-up d2">{HERO.text}</p>
          <div className="hero-actions fade-up d3">
            <Link className="btn-gold-sq" to="/register">{HERO.primary} <span className="arrow">↗</span></Link>
            <a className="btn-gold-outline" href="#committees" onClick={(e) => { e.preventDefault(); document.getElementById("committees")?.scrollIntoView({ behavior: "smooth" }); }}>{HERO.secondary} <span className="arrow">↓</span></a>
          </div>
        </div>

        <div className="emblem-wrap fade-up d4">
          <div className="emblem">
            <span className="ring"></span>
            <span className="ring"></span>
            <span className="ring"></span>
            <span className="ring pulse"></span>
            <span className="orbit"></span>
            <span className="orbit o2"></span>
            <img className="hero-logo" src={SITE.heroLogo} alt="OVS MUN logo" />
          </div>
          <div style={{ textAlign: "center" }} aria-live="polite">
            <div className="mini-count-label">{t.live ? "The conference is live" : "Conference begins in"}</div>
            {!t.live && <div className="mini-count" style={{ marginTop: 10 }}>
              <div><b>{pad(t.d)}</b><small>Days</small></div>
              <div><b>{pad(t.h)}</b><small>Hours</small></div>
              <div><b>{pad(t.m)}</b><small>Mins</small></div>
              <div><b>{pad(t.s)}</b><small>Secs</small></div>
            </div>}
          </div>
        </div>
      </div>
    </section>
  );
}
