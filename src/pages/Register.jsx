import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { COMMITTEES, SITE, pkr } from "../data/site";
import PageHero from "../components/PageHero";
import Ambassadors from "../components/Ambassadors";
import { submitRegistration } from "../lib/api";

const KEY = "ovs-mun-reg-draft";
const STEP_INFO = [
  ["Details", "Contact details"],
  ["Committees", "Your preferences"],
  ["Review", "Check everything"],
  ["Payment", "Pay and upload"],
];
const emptyDelegate = { name: "", email: "", c1: "", c2: "" };
const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v);

function Field({ label, error, hint, full, children }) {
  return (
    <div className={`field ${full ? "full" : ""} ${error ? "invalid" : ""}`}>
      <label>{label}</label>
      {children}
      {error && <div className="err">{error}</div>}
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}

export default function Register() {
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
  const saved = load();
  const [info, setInfo] = useState(() => {
    const { cnic, ref, ...rest } = saved?.info || {}; // drop CNIC saved by older versions of the form
    return { inst: "", city: "", rep: "", phone: "", email: "", ...rest };
  });
  const [delegates, setDelegates] = useState(saved?.delegates?.length ? saved.delegates.slice(0, 1) : [{ ...emptyDelegate }]);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [drag, setDrag] = useState(false);
  const [done, setDone] = useState(null);
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState("");
  const top = useRef(null);

  const n = 1;
  const total = SITE.fees.individual;

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ info, delegates })); } catch {}
  }, [info, delegates]);

  const setI = (k) => (e) => { setInfo({ ...info, [k]: e.target.value }); setErrors({ ...errors, [k]: null }); };
  const setD = (i, k) => (e) => {
    const copy = delegates.map((d) => ({ ...d }));
    copy[i][k] = e.target.value;
    setDelegates(copy);
    setErrors({ ...errors, [`d${i}${k}`]: null });
  };

  function validate(s) {
    const e = {};
    if (s === 0) {
      if (!info.inst.trim()) e.inst = "Enter the name";
      if (!info.city.trim()) e.city = "Enter your city";
      if (!info.rep.trim()) e.rep = "Enter a name";
      if (!info.phone.trim()) e.phone = "Enter a phone number";
      if (!isEmail(info.email)) e.email = "Enter a valid email";
    }
    if (s === 1) {
      for (let i = 0; i < n; i++) {
        const d = delegates[i];
        if (!d.c1) e[`d${i}c1`] = "Pick a committee";
        if (!d.c2 || d.c2 === d.c1) e[`d${i}c2`] = "Pick a different second choice";
      }
    }
    if (s === 3 && !file) e.file = "Upload your payment slip";
    return e;
  }

  function go(target) {
    if (target > step) {
      for (let s = step; s < target; s++) {
        const e = validate(s);
        if (Object.keys(e).length) { setErrors(e); setStep(s); return; }
      }
    }
    setErrors({});
    setStep(target);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function submit(ev) {
    ev.preventDefault();
    for (let s = 0; s < 4; s++) {
      const e = validate(s);
      if (Object.keys(e).length) { setErrors(e); setStep(s); return; }
    }
    setSending(true);
    setSendErr("");
    let ref;
    try {
      const res = await submitRegistration({
        name: info.rep, institute: info.inst, city: info.city, phone: info.phone, email: info.email,
        c1: delegates[0].c1, c2: delegates[0].c2,
      }, file);
      ref = res.reference;
    } catch (ex) {
      setSending(false);
      setSendErr(ex.message || "Couldn't send your registration. Try again.");
      return;
    }
    setSending(false);
    try { localStorage.removeItem(KEY); } catch {}
    setDone(ref);
  }

  const committeeSelect = (i, k) => (
    <select value={delegates[i][k]} onChange={setD(i, k)}>
      <option value="">Choose…</option>
      {COMMITTEES.map((c) => <option key={c.id} value={c.abbr}>{c.abbr} – {c.name}</option>)}
    </select>
  );


  return (
    <>
      <PageHero crumb={<><Link to="/">Home</Link> / Register</>} title="Claim your" accent="seat." text={`Two days, ${SITE.dates}, online.`} />
      <div className="container form-wrap" ref={top}>
        <aside>
          <ol className="stepper">
            {STEP_INFO.map(([b, s], i) => (
              <li key={b} className={i === step ? "active" : i < step ? "done" : ""}>
                <button type="button" onClick={() => !done && go(i)}><span className="n">{i + 1}</span><span><b>{b}</b><small>{s}</small></span></button>
              </li>
            ))}
          </ol>
          <div className="fee-mini">
            <p>Individual delegate: <b>{pkr(SITE.fees.individual)}</b> per person, no delegation fee.</p>
            <p style={{ marginTop: 12 }}>Your total: <b>{pkr(total)}</b></p>
          </div>
        </aside>

        <div className="panel fade-up d2">
          {done ? (
            <div className="success">
              <div className="check"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#45d9ff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg></div>
              <h2 style={{ fontFamily: "var(--display)", fontSize: 30 }}>Registration submitted</h2>
              <p style={{ color: "var(--muted)", maxWidth: 440, margin: "0 auto 24px", fontSize: 17 }}>{SITE.confirmationMessage}</p>
              <Link className="btn btn-primary" to="/">Back to home <span className="arrow">→</span></Link>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              {step === 0 && (
                <div className="form-step show">
                  <h2>Your information</h2>
                  <p>The form points out anything missing before you submit.</p>
                  <div className="fields">
                    <Field full label="Institute / Organization" error={errors.inst}><input value={info.inst} onChange={setI("inst")} /></Field>
                    <Field label="City" error={errors.city}><input value={info.city} onChange={setI("city")} /></Field>
                    <Field label="Your full name" error={errors.rep}><input value={info.rep} onChange={setI("rep")} /></Field>
                    <Field full label="Phone (WhatsApp)" error={errors.phone}><input type="tel" value={info.phone} onChange={setI("phone")} /></Field>
                    <Field full label="Email" error={errors.email}><input type="email" value={info.email} onChange={setI("email")} /></Field>
                  </div>
                  <div className="form-actions"><span></span><button type="button" className="btn btn-primary" onClick={() => go(1)}>Continue <span className="arrow">→</span></button></div>
                  <p className="saved-note"><span className="pulse-dot"></span> Your answers are saved on this device as you type and cleared when you submit.</p>
                </div>
              )}

              {step === 1 && (
                <div className="form-step show">
                  <h2>Committee preferences</h2>
                  <p>Pick two different committees, in order of preference.</p>
                  <div className="fields">
                    <Field label="Committee preference 1" error={errors.d0c1}>{committeeSelect(0, "c1")}</Field>
                    <Field label="Committee preference 2" error={errors.d0c2}>{committeeSelect(0, "c2")}</Field>
                  </div>
                  <p className="note" style={{ marginTop: 16 }}>
                    {`Registration fee: ${pkr(SITE.fees.individual)}, no delegation fee.`}
                  </p>
                  <div className="form-actions"><button type="button" className="btn btn-ghost" onClick={() => go(0)}>← Back</button><button type="button" className="btn btn-primary" onClick={() => go(2)}>Continue <span className="arrow">→</span></button></div>
                </div>
              )}

              {step === 2 && (
                <div className="form-step show">
                  <h2>Review</h2>
                  <p>Check everything before you pay.</p>
                  <div className="review-list">
                    {[
                      ["Registration type", "Individual delegate"],
                      ["Institute / Organization", info.inst], ["City", info.city], ["Name", info.rep],
                      ["Phone (WhatsApp)", info.phone], ["Email", info.email],
                      ["Committee preferences", `1. ${delegates[0].c1} · 2. ${delegates[0].c2}`],
                      ["Total payable", pkr(total)],
                    ].map(([k, v]) => <div className="review-row" key={k}><span>{k}</span><b>{v}</b></div>)}
                  </div>
                  <div className="form-actions"><button type="button" className="btn btn-ghost" onClick={() => go(1)}>← Back</button><button type="button" className="btn btn-primary" onClick={() => go(3)}>Looks good, go to payment <span className="arrow">→</span></button></div>
                </div>
              )}

              {step === 3 && (
                <div className="form-step show">
                  <h2>Payment</h2>
                  <p>Pay <b>{pkr(total)}</b> using any one of the options below, then upload the payment slip or a screenshot of it. Your seat is confirmed after our team approves it.</p>
                  <div className="pay-options">
                    {SITE.payments.map((p) => (
                      <div className="bank pay-option" key={p.method}>
                        <h3>{p.method}</h3>
                        {p.note && <p className="note">{p.note}</p>}
                        <dl>
                          {p.rows.map(([k, v]) => (
                            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                          ))}
                        </dl>
                      </div>
                    ))}
                  </div>
                  <p className="note" style={{ marginBottom: 18 }}>Questions about payment? Email <a href={`mailto:${SITE.email}`} style={{ color: "var(--gold)" }}>{SITE.email}</a>.</p>
                  <div className={`field ${errors.file ? "invalid" : ""}`}>
                    <label
                      className={`upload ${drag ? "drag" : ""}`}
                      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                      onDragLeave={() => setDrag(false)}
                      onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files[0]) { setFile(e.dataTransfer.files[0]); setErrors({}); } }}
                    >
                      <input type="file" accept="image/*,application/pdf" onChange={(e) => { setFile(e.target.files[0] || null); setErrors({}); }} />
                      <div style={{ fontSize: 28, marginBottom: 6 }}>⬆</div>
                      <span>{file ? `✓ ${file.name}` : "Drop your payment slip / screenshot here or click to choose (image or PDF)"}</span>
                    </label>
                    {errors.file && <div className="err">{errors.file}</div>}
                  </div>
                  <div className="form-actions"><button type="button" className="btn btn-ghost" onClick={() => go(2)}>← Back</button><button type="submit" className="btn btn-primary" disabled={sending}>{sending ? "Sending…" : <>Submit registration <span className="arrow">→</span></>}</button></div>
                  {sendErr && <p className="err" style={{ marginTop: 12 }}>{sendErr}</p>}
                </div>
              )}
            </form>
          )}
        </div>
      </div>
      <Ambassadors id="reg-ambassadors" />
    </>
  );
}
