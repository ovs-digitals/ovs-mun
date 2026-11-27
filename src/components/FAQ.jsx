import { useState } from "react";
import { FAQ as ITEMS } from "../data/site";

export default function FAQ() {
  const [open, setOpen] = useState(-1);
  return (
    <section className="block" id="faq">
      <div className="container">
        <div className="section-head center reveal">
          <span className="kicker">FAQ</span>
          <h2>Before you <span className="grad-text">ask.</span></h2>
        </div>
        {/* reveal sits on the wrapper: React rewrites each item's class when it opens, which would drop the "in" class */}
        <div className="faq reveal">
          {ITEMS.map((f, i) => (
            <div className={`faq-item ${open === i ? "open" : ""}`} key={f.q}>
              <button className="faq-q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                {f.q}<span className="pm"></span>
              </button>
              <div className="faq-a"><div>{f.a.split("\n").map((line, j) => <p key={j}>{line}</p>)}</div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
