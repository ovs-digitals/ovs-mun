import { PILLARS, STATS } from "../data/site";
import Counter from "./Counter";
import Icon from "./Icon";

export default function About() {
  return (
    <section className="block" id="about">
      <div className="container">
        <div className="section-head center reveal">
          <span className="kicker">The conference</span>
          <h2>Ideas · Dialogue · <span className="grad-text">Action</span></h2>
        </div>
        <div className="pillars" data-stagger>
          {PILLARS.map((p, i) => (
            <div className="pillar reveal" key={p.title}>
              <span className="num">0{i + 1}</span>
              <div className="ico"><Icon name={p.icon} /></div>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
        <div className="bridge">
          <div className="reveal from-left">
            <h3>A bridge between schools, <span className="grad-text">from your own home.</span></h3>
            <p>The conference is fully online. Registration, verification, your committee, portfolio, study guide and session links all arrive on your personal dashboard.</p>
          </div>
          <div className="stats" data-stagger>
            {STATS.map((s) => (
              <div className="stat reveal zoom" key={s.label}>
                <Counter value={s.value} suffix={s.suffix} />
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
