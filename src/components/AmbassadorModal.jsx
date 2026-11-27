import { useEffect } from "react";
import { SITE } from "../data/site";

export default function AmbassadorModal({ open, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className={`modal ${open ? "open" : ""}`} onClick={(e) => e.target === e.currentTarget && onClose()} role="dialog" aria-modal="true" aria-hidden={!open}>
      <div className="modal-box">
        <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        <h3>Apply for Campus Ambassador</h3>
        <p>Pick the track that fits you. The application opens in a new tab.</p>
        <a className="btn btn-primary btn-block" href={SITE.ambassadorForms.private} target="_blank" rel="noopener noreferrer">Apply as a Private Campus Ambassador <span className="arrow">↗</span></a>
        <a className="btn btn-ghost btn-block" style={{ marginTop: 10 }} href={SITE.ambassadorForms.school} target="_blank" rel="noopener noreferrer">Apply as an OVS Campus Ambassador <span className="arrow">↗</span></a>
      </div>
    </div>
  );
}
