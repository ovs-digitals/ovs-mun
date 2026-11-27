import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { NAV_LINKS } from "../data/site";
import Logo from "./Logo";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // highlight the section currently on screen
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive("#" + e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    document.querySelectorAll("section[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  // Section links scroll on the home page, or go home first from other pages
  const goSection = (e, href) => {
    e.preventDefault();
    setOpen(false);
    const scroll = () => document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    if (pathname !== "/") {
      navigate("/");
      setTimeout(scroll, 120);
    } else scroll();
  };

  return (
    <>
      <header className={`nav ${scrolled ? "scrolled" : ""}`}>
        <div className="container nav-inner">
          <Logo />
          <ul className="nav-links">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className={active === l.href && pathname === "/" ? "active" : ""} onClick={(e) => goSection(e, l.href)}>
                  {l.label}
                </a>
              </li>
            ))}
            <li><Link to="/login">Login</Link></li>
          </ul>
          <div className="nav-cta">
            <Link className="btn-gold-sq" to="/register">
              Register <span className="arrow">↗</span>
            </Link>
            <button className={`burger ${open ? "open" : ""}`} aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </header>
      <nav className={`drawer ${open ? "open" : ""}`} aria-hidden={!open}>
        {NAV_LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={(e) => goSection(e, l.href)}>{l.label}</a>
        ))}
        <Link to="/login" onClick={() => setOpen(false)}>Login</Link>
        <Link className="btn btn-primary" to="/register" onClick={() => setOpen(false)}>Register <span className="arrow">→</span></Link>
      </nav>
    </>
  );
}
