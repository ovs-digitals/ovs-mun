import { STEPS } from "../data/site";

export default function HowToRegister() {
  return (
    <section className="block" id="how">
      <div className="container">
        <div className="section-head reveal">
          <span className="kicker">How to register</span>
          <h2>Four steps to <span className="grad-text">your seat.</span></h2>
        </div>
        <div className="steps" data-stagger>
          <div className="progress-line"></div>
          {STEPS.map((s, i) => (
            <div className="step reveal" key={s.title}>
              <div className="circle">{i + 1}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
