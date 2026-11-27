import { useState } from "react";
import { COMMITTEES } from "../data/site";
import FolderCard from "./FolderCard";
import CommitteeDossier from "./CommitteeDossier";

export default function Committees() {
  const [openId, setOpenId] = useState(null);
  return (
    <section className="block" id="committees">
      <div className="container">
        <div className="section-head reveal">
          <span className="kicker">The committees</span>
          <h2>Five rooms. <span className="grad-text">Pick your arena.</span></h2>
          <p>Choose two committee preferences at registration. Allocations are emailed and shown on your dashboard after verification. Click a file to open it.</p>
        </div>
        <div className="folder-grid" data-stagger>
          {COMMITTEES.map((c) => (
            <FolderCard key={c.id} c={c} onOpen={setOpenId} />
          ))}
        </div>
      </div>
      <CommitteeDossier committees={COMMITTEES} openId={openId} onClose={() => setOpenId(null)} onSwitch={setOpenId} />
    </section>
  );
}
