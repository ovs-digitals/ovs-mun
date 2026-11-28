import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { COMMITTEES, SITE, pkr } from "../data/site";
import PageHero from "../components/PageHero";
import Ambassadors from "../components/Ambassadors";
import { submitRegistration } from "../lib/api";

const KEY = "ovs-mun-reg-draft";
const STEP_INFO = [
  ["Details", "Contact details"],
  ["Committees", "Preferences"],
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

const { delegate: DELEGATE_FEE, delegationMin: MIN, delegationMax: MAX } = SITE.fees;
const TYPE_LABEL = { individual: "Individual delegate", delegation: "Delegation" };

export default function Register() {
  const [params] = useSearchParams();
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
  const saved = load();
  const [info, setInfo] = useState(() => {
    const { cnic, ref, ...rest } = saved?.info || {}; // drop CNIC saved by older versions of the form
    return { inst: "", city: "", rep: "", phone: "", email: "", ...rest };
  });
  const [type, setType] = useState(() => {
    const q = params.get("type");
    if (q === "individual" || q === "delegation") return q;
    return saved?.type === "delegation" ? "delegation" : "individual";
  });
  const [count, setCount] = useState(() => Math.min(MAX, Math.max(MIN, Number(saved?.count) || MIN)));
  const [delegates, setDelegates] = useState(() => {
    const list = (saved?.delegates || []).slice(0, MAX).map((d) => ({ ...emptyDelegate, ...d }));
    while (list.length < MAX) list.push({ ...emptyDelegate });
    return list;
  });
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [drag, setDrag] = useState(false);
  const [done, setDone] = useState(null);
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState("");
  const top = useRef(null);

  const isDel = type === "delegation";
  const n = isDel ? count : 1;
  const total = isDel ? n * DELEGATE_FEE : SITE.fees.individual;
  // Delegate 1 is the person filling in the form (the head delegate in a delegation)
  const members = delegates.slice(0, n).map((d, i) => (i === 0 ? { ...d, name: info.rep, email: info.email } : d));

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ info, delegates, type, count })); } catch {}
  }, [info, delegates, type, count]);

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
        if (i > 0 && !d.name.trim()) e[`d${i}name`] = "Enter the delegate's name";
        if (i > 0 && !isEmail(d.email)) e[`d${i}email`] = "Enter a valid email";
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
      const fields = {
        type, name: info.rep, institute: info.inst, city: info.city, phone: info.phone, email: info.email,
        c1: delegates[0].c1, c2: delegates[0].c2,
      };
      if (isDel) {
        fields.count = String(n);
        fields.delegates = JSON.stringify(members.map(({ name, email, c1, c2 }) => ({ name: name.trim(), email: email.trim(), c1, c2 })));
      }
      const res = await submitRegistration(fields, file);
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
            {isDel
              ? <p>Delegation: <b>{n} × {pkr(DELEGATE_FEE)}</b>. No delegation fee.</p>
              : <p>Individual delegate: <b>{pkr(SITE.fees.individual)}</b> per person.</p>}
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
                  <div className="reg-type" role="radiogroup" aria-label="Registration type">
                    <label className={!isDel ? "on" : ""}>
                      <input type="radio" name="regtype" checked={!isDel} onChange={() => setType("individual")} />
                      <b>Individual delegate</b><small>1 person · {pkr(SITE.fees.individual)}</small>
                    </label>
                    <label className={isDel ? "on" : ""}>
                      <input type="radio" name="regtype" checked={isDel} onChange={() => setType("delegation")} />
                      <b>Delegation</b><small>{MIN}–{MAX} members · {pkr(DELEGATE_FEE)} each · no delegation fee</small>
                    </label>
                  </div>
                  <div className="fields">
                    {isDel && (
                      <Field full label="Number of delegates (including you)">
                        <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
                          {Array.from({ length: MAX - MIN + 1 }, (_, k) => MIN + k).map((c) => (
                            <option key={c} value={c}>{c} delegates · {pkr(c * DELEGATE_FEE)}</option>
                          ))}
                        </select>
                      </Field>
                    )}
                    <Field full label="Institute / Organization" error={errors.inst}><input value={info.inst} onChange={setI("inst")} /></Field>
                    <Field label="City" error={errors.city}><input value={info.city} onChange={setI("city")} /></Field>
                    <Field label={isDel ? "Head delegate's full name" : "Your full name"} error={errors.rep}><input value={info.rep} onChange={setI("rep")} /></Field>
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
                  <p>{isDel ? "Add each delegate and pick two different committees for each, in order of preference." : "Pick two different committees, in order of preference."}</p>
                  {isDel ? (
                    members.map((d, i) => (
                      <div className="delegate-block" key={i}>
                        <h3>Delegate {i + 1}{i === 0 ? " · head delegate" : ""}</h3>
                        <div className="fields">
                          {i === 0 ? (
                            <p className="note full">{d.name || "Your name"} · {d.email || "your email"} (from step 1)</p>
                          ) : (
                            <>
                              <Field label="Full name" error={errors[`d${i}name`]}><input value={delegates[i].name} onChange={setD(i, "name")} /></Field>
                              <Field label="Email" error={errors[`d${i}email`]}><input type="email" value={delegates[i].email} onChange={setD(i, "email")} /></Field>
                            </>
                          )}
                          <Field label="Committee preference 1" error={errors[`d${i}c1`]}>{committeeSelect(i, "c1")}</Field>
                          <Field label="Committee preference 2" error={errors[`d${i}c2`]}>{committeeSelect(i, "c2")}</Field>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="fields">
                      <Field label="Committee preference 1" error={errors.d0c1}>{committeeSelect(0, "c1")}</Field>
                      <Field label="Committee preference 2" error={errors.d0c2}>{committeeSelect(0, "c2")}</Field>
                    </div>
                  )}
                  <p className="note" style={{ marginTop: 16 }}>
                    {isDel
                      ? `Total: ${n} × ${pkr(DELEGATE_FEE)} = ${pkr(total)}. Delegations are free: no delegation fee.`
                      : `Registration fee: ${pkr(SITE.fees.individual)}.`}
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
                      ["Registration type", isDel ? `Delegation · ${n} delegates` : TYPE_LABEL.individual],
                      ["Institute / Organization", info.inst], ["City", info.city], [isDel ? "Head delegate" : "Name", info.rep],
                      ["Phone (WhatsApp)", info.phone], ["Email", info.email],
                      ...(isDel
                        ? members.map((d, i) => [`Delegate ${i + 1}`, `${d.name} · ${d.c1} / ${d.c2}`])
                        : [["Committee preferences", `1. ${delegates[0].c1} · 2. ${delegates[0].c2}`]]),
                      ["Total payable", isDel ? `${pkr(total)} (${n} × ${pkr(DELEGATE_FEE)}, no delegation fee)` : pkr(total)],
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
