// Talks to the backend in /server (Node + Express + MongoDB).
//
// DEMO MODE (VITE_DEMO=1 at build time, used for the online preview only):
// no backend is needed. Sample students are shown and everything is saved in
// this browser only.
import { SAMPLE_REGISTRATIONS, demoSlip } from "../data/sampleRegistrations";
import { SITE } from "../data/site";

export const DEMO = import.meta.env.VITE_DEMO === "1";
export const DEMO_USER = "admin";
export const DEMO_PASSWORD = "ovs-admin";
// Leave VITE_API_URL empty when the backend serves the website (same address).
const API = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

class ApiError extends Error {
  constructor(message, code) { super(message); this.code = code; }
}

async function request(path, { token, json, form, method } = {}) {
  let res;
  try {
    res = await fetch(API + path, {
      method: method || (json || form ? "POST" : "GET"),
      headers: { ...(json ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: json ? JSON.stringify(json) : form,
    });
  } catch {
    throw new ApiError("Can't reach the server. Is the backend running?", "network");
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) throw new ApiError("Your admin session has ended. Log in again.", "auth");
  if (!res.ok || data.ok === false) throw new ApiError(data.error || `Server error (${res.status})`, data.error || res.status);
  return data;
}

// ---------- Demo storage ----------
const DEMO_KEY = "ovs-mun-demo-registrations-v2";
const memory = {};
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return memory[k] ?? null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { memory[k] = v; } },
};
function demoList() {
  const raw = store.get(DEMO_KEY);
  if (raw) { try { return JSON.parse(raw); } catch {} }
  const seed = SAMPLE_REGISTRATIONS.map((r) => ({ ...r }));
  store.set(DEMO_KEY, JSON.stringify(seed));
  return seed;
}
function demoSave(list) {
  try { store.set(DEMO_KEY, JSON.stringify(list)); }
  catch { store.set(DEMO_KEY, JSON.stringify(list.map((r) => ({ ...r, slipData: r.slipData?.length > 300000 ? "" : r.slipData })))); }
}
export function resetDemo() { demoSave(SAMPLE_REGISTRATIONS.map((r) => ({ ...r }))); }
const readFile = (file) => new Promise((res) => {
  const fr = new FileReader();
  fr.onload = () => res(fr.result);
  fr.onerror = () => res("");
  fr.readAsDataURL(file);
});

// ---------- Student ----------
export async function submitRegistration(fields, slip) {
  if (DEMO) {
    const reference = `OVS26-${Math.floor(Math.random() * 90000) + 10000}`;
    const slipData = slip.size < 1500000 ? await readFile(slip) : "";
    demoSave([{
      id: reference, reference, ...fields, email: fields.email.toLowerCase(), hasSlip: true,
      ...(fields.type === "delegation"
        ? { count: Number(fields.count), delegates: JSON.parse(fields.delegates), total: Number(fields.count) * SITE.fees.delegate }
        : { type: "individual", count: 1, total: SITE.fees.individual }),
      slipName: slip.name, slipType: slip.type, slipData, status: "pending", rejectionReason: "",
      submittedAt: new Date().toISOString(),
    }, ...demoList()]);
    return { reference, status: "pending" };
  }
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => form.append(k, v));
  form.append("slip", slip);
  return request("/api/registrations", { form });
}

export async function checkStatus(reference, email) {
  if (DEMO) {
    const r = demoList().find((x) => x.reference === reference.trim().toUpperCase() && x.email === email.trim().toLowerCase());
    if (!r) throw new ApiError("No registration found with that reference number and email.", 404);
    return r;
  }
  return request("/api/registrations/status", { json: { reference, email } });
}

// ---------- Admin ----------
export async function adminLogin(username, password) {
  if (DEMO) {
    if (username !== DEMO_USER || password !== DEMO_PASSWORD) throw new ApiError("Wrong username or password.", "login");
    return "demo-token";
  }
  return (await request("/api/admin/login", { json: { username, password } })).token;
}

export async function listRegistrations(token) {
  if (DEMO) return demoList();
  return (await request("/api/admin/registrations", { token })).registrations;
}

// Returns a URL that an <img> / <iframe> can show
export async function slipUrl(token, reg) {
  if (DEMO) return reg.slipData || demoSlip(reg);
  let res;
  try { res = await fetch(`${API}/api/admin/registrations/${reg.id}/slip`, { headers: { Authorization: `Bearer ${token}` } }); }
  catch { throw new ApiError("Can't reach the server.", "network"); }
  if (res.status === 401) throw new ApiError("Your admin session has ended. Log in again.", "auth");
  if (!res.ok) throw new ApiError("Couldn't load the payment slip.", res.status);
  return URL.createObjectURL(await res.blob());
}

export async function setStatus(token, reg, status, reason = "") {
  if (DEMO) {
    const patch = { status, rejectionReason: status === "rejected" ? reason : "", reviewedAt: status === "pending" ? null : new Date().toISOString() };
    // Demo: pretend the confirmation email was sent
    if (status === "approved" && !reg.emailSentAt) Object.assign(patch, { emailSentAt: new Date().toISOString(), emailError: "" });
    demoSave(demoList().map((r) => (r.id === reg.id ? { ...r, ...patch } : r)));
    return { ...reg, ...patch };
  }
  return (await request(`/api/admin/registrations/${reg.id}`, { method: "PATCH", token, json: { status, reason } })).registration;
}

// Send the confirmation + welcome email again
export async function resendEmail(token, reg) {
  if (DEMO) {
    const patch = { emailSentAt: new Date().toISOString(), emailError: "" };
    demoSave(demoList().map((r) => (r.id === reg.id ? { ...r, ...patch } : r)));
    return { ...reg, ...patch };
  }
  return (await request(`/api/admin/registrations/${reg.id}/email`, { token, json: {} })).registration;
}
