import { useEffect, useMemo, useState } from "react";
import PageHero from "../components/PageHero";
import { COMMITTEES, SITE, pkr } from "../data/site";
import { DEMO, DEMO_USER, DEMO_PASSWORD, adminLogin, listRegistrations, setStatus, slipUrl, resetDemo, resendEmail } from "../lib/api";

const SESSION = "ovs-mun-admin-token";
const ss = {
  get() { try { return sessionStorage.getItem(SESSION); } catch { return null; } },
  set(v) { try { v ? sessionStorage.setItem(SESSION, v) : sessionStorage.removeItem(SESSION); } catch {} },
};

const STATUS = {
  pending: { label: "Pending review", cls: "pending" },
  approved: { label: "Approved", cls: "approved" },
  rejected: { label: "Rejected", cls: "rejected" },
};

const fmtDate = (iso) => {
  const d = new Date(iso);
  return isNaN(d) ? iso || "—" : d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
};
const waLink = (phone) => {
  let p = String(phone || "").replace(/\D/g, "");
  if (p.startsWith("0")) p = "92" + p.slice(1);
  return p ? `https://wa.me/${p}` : null;
};

const isDelegation = (r) => r.type === "delegation" && (r.delegates || []).length > 0;
const people = (r) => (isDelegation(r) ? r.delegates.length : 1);

function downloadCsv(rows) {
  const head = ["Reference", "Submitted", "Type", "Delegates", "Name", "Institute", "City", "Phone", "Email", "Committee 1", "Committee 2", "Delegation members", "Referral", "Fee (PKR)", "Status", "Rejection reason"];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const memberText = (r) => (r.delegates || []).map((d, i) => `${i + 1}. ${d.name} <${d.email}> ${d.c1}/${d.c2}`).join("; ");
  const lines = [head, ...rows.map((r) => [r.reference, fmtDate(r.submittedAt), isDelegation(r) ? "Delegation" : "Individual", r.count || 1, r.name, r.institute, r.city, r.phone, r.email, r.c1, r.c2, memberText(r), r.referral, r.total, STATUS[r.status]?.label, r.rejectionReason])]
    .map((l) => l.map(esc).join(","));
  const blob = new Blob(["﻿" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "ovs-mun-registrations.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function AdminLogin({ onLogin }) {
  const [user, setUser] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!user || !pw) { setErr("Enter the admin username and password"); return; }
    setBusy(true); setErr("");
    try { onLogin(await adminLogin(user, pw)); }
    catch (ex) { setErr(ex.message); setBusy(false); }
  }

  return (
    <>
      <PageHero center title="Admin" accent="login" text="For the OVS MUN organising team only." />
      <div className="narrow">
        <form className="panel fade-up d2" noValidate onSubmit={submit}>
          <div className="field">
            <label htmlFor="auser">Admin username</label>
            <input id="auser" autoComplete="username" value={user} onChange={(e) => { setUser(e.target.value); setErr(""); }} />
          </div>
          <div className="field" style={{ marginTop: 14 }}>
            <label htmlFor="apw">Admin password</label>
            <input id="apw" type="password" autoComplete="current-password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(""); }} />
          </div>
          <button className="btn btn-primary btn-block" type="submit" disabled={busy} style={{ marginTop: 20 }}>
            {busy ? "Checking…" : <>Open dashboard <span className="arrow">→</span></>}
          </button>
          {err && <p className="err-line">{err}</p>}
          {DEMO && (
            <p className="note admin-demo-note">
              Demo: username <b>{DEMO_USER}</b>, password <b>{DEMO_PASSWORD}</b>
            </p>
          )}
        </form>
      </div>
    </>
  );
}

function SlipModal({ reg, url, error, busy, onClose, onApprove, onReject }) {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const isPdf = reg.slipType === "application/pdf";

  return (
    <div className="slip-modal" role="dialog" aria-modal="true" aria-label={`Payment slip of ${reg.name}`} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="slip-box">
        <div className="slip-head">
          <div>
            <b>{reg.name}</b>
            <small>{reg.reference} · should be {pkr(reg.total || SITE.fees.individual)}</small>
          </div>
          <button className="modal-x" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="slip-view">
          {error ? <p className="err-line">{error}</p>
            : !url ? <p className="note">Loading slip…</p>
            : isPdf ? <iframe title="Payment slip" src={url} />
            : <img src={url} alt={`Payment slip of ${reg.name}`} />}
        </div>
        {url && !isPdf && <a className="slip-open" href={url} target="_blank" rel="noreferrer">Open full size</a>}
        <div className="slip-actions">
          {rejecting ? (
            <>
              <div className="field" style={{ flex: "1 1 100%" }}>
                <label htmlFor="rreason">Reason (the student sees this)</label>
                <input id="rreason" placeholder="e.g. Amount is wrong / slip is not clear" value={reason} onChange={(e) => setReason(e.target.value)} />
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setRejecting(false)}>Cancel</button>
              <button className="btn btn-sm btn-danger" disabled={busy} onClick={() => onReject(reason)}>{busy ? "Saving…" : "Reject payment"}</button>
            </>
          ) : (
            <>
              <span className={`pill ${reg.status}`}>{STATUS[reg.status].label}</span>
              {reg.status !== "rejected" && <button className="btn btn-ghost btn-sm" onClick={() => setRejecting(true)}>✕ Reject</button>}
              {reg.status !== "approved" && <button className="btn btn-primary btn-sm btn-approve" disabled={busy} onClick={onApprove}>{busy ? "Approving…" : "✓ Approve payment"}</button>}
              {reg.status !== "approved" && <p className="note slip-hint">Approving confirms the seat and emails {reg.email} a confirmation + welcome message.</p>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Admin() {
  const [token, setToken] = useState(() => ss.get());
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("pending");
  const [committee, setCommittee] = useState("");
  const [saving, setSaving] = useState({});
  const [view, setView] = useState(null); // { reg, url, error }

  function logout() { ss.set(null); setToken(null); setList(null); setLoading(false); setView(null); }

  async function refresh(t = token) {
    setLoading(true); setError("");
    try { setList(await listRegistrations(t)); }
    catch (ex) { if (ex.code === "auth") return logout(); setError(ex.message); }
    setLoading(false);
  }

  useEffect(() => { if (token) refresh(token); }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  async function openSlip(reg) {
    setView({ reg, url: "", error: "" });
    try {
      const url = await slipUrl(token, reg);
      setView((v) => v && v.reg.id === reg.id ? { ...v, url } : v);
    } catch (ex) {
      if (ex.code === "auth") return logout();
      setView((v) => v && { ...v, error: ex.message });
    }
  }
  function closeSlip() {
    if (view?.url?.startsWith("blob:")) URL.revokeObjectURL(view.url);
    setView(null);
  }

  async function update(reg, status, reason) {
    setSaving((s) => ({ ...s, [reg.id]: true })); setError("");
    try {
      const updated = await setStatus(token, reg, status, reason);
      setList((l) => l.map((x) => (x.id === reg.id ? { ...x, ...updated } : x)));
      if (view?.reg.id === reg.id) closeSlip();
      if (status === "approved" && updated.emailError) setError(`${reg.name} is approved, but the confirmation email failed: ${updated.emailError}`);
    } catch (ex) {
      if (ex.code === "auth") return logout();
      setError(`Couldn't update ${reg.reference}: ${ex.message}`);
    }
    setSaving((s) => ({ ...s, [reg.id]: false }));
  }

  async function resend(reg) {
    setSaving((s) => ({ ...s, ["m" + reg.id]: true })); setError("");
    try {
      const updated = await resendEmail(token, reg);
      setList((l) => l.map((x) => (x.id === reg.id ? { ...x, ...updated } : x)));
      if (updated.emailError) setError(`Email to ${reg.email} failed: ${updated.emailError}`);
    } catch (ex) {
      if (ex.code === "auth") return logout();
      setError(ex.message);
    }
    setSaving((s) => ({ ...s, ["m" + reg.id]: false }));
  }

  const all = list || [];
  const count = (st) => all.filter((r) => r.status === st).length;
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return [...all]
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
      .filter((r) => filter === "all" || r.status === filter)
      .filter((r) => !committee || r.c1 === committee || r.c2 === committee || (r.delegates || []).some((d) => d.c1 === committee || d.c2 === committee))
      .filter((r) => !t || [r.name, r.reference, r.institute, r.city, r.email, r.phone, ...(r.delegates || []).flatMap((d) => [d.name, d.email])].some((v) => String(v || "").toLowerCase().includes(t)));
  }, [list, q, filter, committee]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!token) return <AdminLogin onLogin={(t) => { ss.set(t); setToken(t); }} />;

  const approved = count("approved");
  const fee = SITE.fees.individual;
  const received = all.filter((r) => r.status === "approved").reduce((sum, r) => sum + (r.total || fee), 0);
  const students = all.reduce((sum, r) => sum + people(r), 0);

  return (
    <section className="admin container">
      <div className="admin-head">
        <div>
          <span className="kicker">Admin dashboard{DEMO ? " · demo" : ""}</span>
          <h1>Registrations</h1>
        </div>
        <div className="admin-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => refresh()} disabled={loading}>{loading ? "Loading…" : "↻ Refresh"}</button>
          <button className="btn btn-ghost btn-sm" onClick={() => downloadCsv(rows)} disabled={!rows.length}>⬇ CSV</button>
          <button className="btn btn-ghost btn-sm" onClick={logout}>Log out</button>
        </div>
      </div>

      {DEMO && (
        <div className="admin-banner">
          Demo: sample students, saved only on this device. Register on the Register page and your entry appears here as Pending.
          {" "}<button className="linklike" onClick={() => { resetDemo(); refresh(); }}>Reset demo</button>
        </div>
      )}
      {error && <div className="admin-banner bad">{error}</div>}

      <div className="admin-stats four">
        {[
          ["all", "Registered", all.length, `forms · ${students} students`],
          ["pending", "Pending review", count("pending"), "slips to check"],
          ["approved", "Approved", approved, `${pkr(received)} received`],
          ["rejected", "Rejected", count("rejected"), "slips not accepted"],
        ].map(([k, label, n, sub]) => (
          <button key={k} className={`a-stat s-${k} ${filter === k ? "on" : ""}`} onClick={() => setFilter(k)}>
            <small>{label}</small><b>{n}</b><span>{sub}</span>
          </button>
        ))}
      </div>

      <div className="admin-tools two">
        <div className="field"><input placeholder="Search name, reference, school, city, phone…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="field">
          <select value={committee} onChange={(e) => setCommittee(e.target.value)}>
            <option value="">All committees</option>
            {COMMITTEES.map((c) => <option key={c.id} value={c.abbr}>{c.abbr}</option>)}
          </select>
        </div>
      </div>

      <p className="admin-count">
        {filter === "all" ? "All registrations" : STATUS[filter].label} · showing {rows.length}
        {filter !== "all" && <> · <button className="linklike" onClick={() => setFilter("all")}>show all</button></>}
      </p>

      {list && !rows.length && (
        <div className="panel admin-empty">
          {!all.length ? "No registrations yet." : filter === "pending" && !q && !committee ? "All caught up: no slips waiting for review." : "No students match these filters."}
        </div>
      )}

      <div className="admin-list">
        {rows.map((r) => {
          const st = STATUS[r.status] || STATUS.pending;
          const wa = waLink(r.phone);
          return (
            <article className={`a-row is-${r.status}`} key={r.id}>
              <div className="a-main">
                <div className="a-name">
                  <b>{r.name}</b>
                  <span className={`pill ${st.cls}`}>{st.label}</span>
                  {isDelegation(r) && <span className="pill delegation">Delegation · {r.delegates.length}</span>}
                </div>
                <div className="a-sub">{r.institute} · {r.city}</div>
                <div className="a-meta">
                  <span className="mono">{r.reference}</span>
                  <span>{fmtDate(r.submittedAt)}</span>
                  {!isDelegation(r) && <span>Committees: <b>{r.c1}</b> / {r.c2}</span>}
                  {r.referral && <span>Referral: {r.referral}</span>}
                </div>
                <div className="a-contact">
                  {wa ? <a href={wa} target="_blank" rel="noreferrer">WhatsApp {r.phone}</a> : <span>{r.phone}</span>}
                  <a href={`mailto:${r.email}`}>{r.email}</a>
                </div>
                {isDelegation(r) && (
                  <ol className="a-members">
                    {r.delegates.map((d, i) => (
                      <li key={i}><b>{d.name}</b> · <a href={`mailto:${d.email}`}>{d.email}</a> · <b>{d.c1}</b> / {d.c2}</li>
                    ))}
                  </ol>
                )}
                {r.status === "rejected" && r.rejectionReason && <div className="a-reason">Reason: {r.rejectionReason}</div>}
                {r.status === "approved" && (
                  <div className={`a-mail ${r.emailSentAt ? "ok" : "bad"}`}>
                    {r.emailSentAt ? <>✉ Confirmation email sent {fmtDate(r.emailSentAt)}</> : <>✉ Email not sent{r.emailError ? `: ${r.emailError}` : ""}</>}
                    <button className="linklike small" onClick={() => resend(r)} disabled={saving["m" + r.id]}>
                      {saving["m" + r.id] ? "Sending…" : r.emailSentAt ? "Send again" : "Send now"}
                    </button>
                  </div>
                )}
              </div>
              <div className="a-side">
                <span className="a-fee">{pkr(r.total || fee)}</span>
                <button className="btn btn-ghost btn-sm" onClick={() => openSlip(r)} disabled={!r.hasSlip}>{r.hasSlip ? "View slip" : "No slip"}</button>
                {r.status === "pending" && (
                  <button className="btn btn-primary btn-sm btn-approve" onClick={() => openSlip(r)}>Check &amp; approve</button>
                )}
                {r.status !== "pending" && (
                  <button className="linklike small" onClick={() => update(r, "pending")} disabled={saving[r.id]}>{saving[r.id] ? "Saving…" : "Move back to pending"}</button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {view && (
        <SlipModal
          reg={view.reg} url={view.url} error={view.error} busy={saving[view.reg.id]}
          onClose={closeSlip}
          onApprove={() => update(view.reg, "approved")}
          onReject={(reason) => update(view.reg, "rejected", reason)}
        />
      )}
    </section>
  );
}
