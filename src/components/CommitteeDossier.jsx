import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import FolderArt from "./FolderArt";
import { SITE } from "../data/site";

// The opened folder: the cover swings open and the committee's paper slides out.
export default function CommitteeDossier({ committees, openId, onClose, onSwitch }) {
  const idx = committees.findIndex((c) => c.id === openId);
  const c = committees[idx];
  const closeRef = useRef(null);

  useEffect(() => {
    if (!c) return;
    const key = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onSwitch(committees[(idx + 1) % committees.length].id);
      if (e.key === "ArrowLeft") onSwitch(committees[(idx - 1 + committees.length) % committees.length].id);
    };
    document.addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [c, idx]);

  if (!c) return null;
  const prev = committees[(idx - 1 + committees.length) % committees.length];
  const next = committees[(idx + 1) % committees.length];

  return (
    <div className="dossier-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-labelledby="dossier-title">
      {/* key={c.id} replays the opening animation when switching files */}
      <div className="dossier" key={c.id}>
        <span className="dossier-tab">{c.file}</span>
        <button className="dossier-close" ref={closeRef} onClick={onClose} aria-label="Close file">×</button>
        <div className="dossier-inner">
          <div className="dossier-cover" aria-hidden="true">
            <FolderArt kind={c.art} />
            <span className="label">{c.abbr}</span>
          </div>
          <article className="dossier-paper">
            <span className="classified">Open · Accepting delegates</span>
            <div className="file-no">{c.file} · OVS MUN '26</div>
            <h2 id="dossier-title">{c.abbr}</h2>
            <div className="sub">{c.name}</div>
            <h4>About the committee</h4>
            <p>{c.about}</p>
            <h4>In the simulation</h4>
            <p>{c.sim}</p>
            <h4>{c.theme ? "Special theme" : "Agendas"}</h4>
            {c.agendas?.length > 0 && (
              <ol className="agenda-list">
                {c.agendas.map((a, i) => (
                  <li key={i}><span className="agenda-no">Agenda {i + 1}</span>{a}</li>
                ))}
              </ol>
            )}
            {c.theme && <p className="agenda-theme">{c.theme}</p>}
            {!c.agendas?.length && !c.theme && <p className="agenda-pending">{SITE.agendaPending}</p>}
            <div className="tags">{c.tags.map((t) => <span key={t}>{t}</span>)}</div>
            <div className="actions">
              <Link className="btn-dark" to="/register" onClick={onClose}>Register as a delegate <span>↗</span></Link>
            </div>
          </article>
        </div>
        <div className="dossier-nav">
          <button onClick={() => onSwitch(prev.id)}>← {prev.abbr}</button>
          <button onClick={() => onSwitch(next.id)}>{next.abbr} →</button>
        </div>
      </div>
    </div>
  );
}
