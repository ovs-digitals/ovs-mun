import { useState } from "react";
import AmbassadorModal from "./AmbassadorModal";

export default function Ambassadors({ id = "ambassadors" }) {
  const [open, setOpen] = useState(false);
  return (
    <section className="block" id={id}>
      <div className="container">
        <div className="amb reveal zoom">
          <div className="rings" aria-hidden="true"><span></span><span></span><span></span></div>
          <div style={{ position: "relative", zIndex: 1 }}>
            <span className="kicker">Campus Ambassadors</span>
            <h2>Represent OVS MUN <span className="grad-text">on your campus.</span></h2>
            <p>Bring your classmates along with your own referral code.</p>
          </div>
          <div className="amb-actions">
            <button className="btn btn-primary" onClick={() => setOpen(true)}>Apply for Campus Ambassador <span className="arrow">→</span></button>
          </div>
        </div>
      </div>
      <AmbassadorModal open={open} onClose={() => setOpen(false)} />
    </section>
  );
}
