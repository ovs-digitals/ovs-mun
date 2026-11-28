// OVS MUN backend: Express + MongoDB
// - Students register and upload a payment slip  -> status "pending"
// - Admin logs in, checks the slip, approves or rejects it
// - Only "approved" registrations are confirmed
import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import multer from "multer";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { sendConfirmation, mailConfigured } from "./mailer.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 4000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/ovs-mun";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "change-this-password";
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString("hex");
const FEE = Number(process.env.FEE_PKR) || 500; // individual delegate
const DELEGATE_FEE = Number(process.env.DELEGATE_FEE_PKR) || FEE; // per delegate in a delegation (no delegation fee)
const DELEGATION_MIN = 3;
const DELEGATION_MAX = 6;
const REF_PREFIX = "OVS26";
const COMMITTEES = ["UNHRC", "UNW", "UNSC", "PNA", "CRISIS"];
const UPLOAD_DIR = path.join(__dirname, "uploads");
const DIST_DIR = path.join(__dirname, "..", "dist");

if (ADMIN_PASSWORD === "change-this-password") {
  console.warn("\n  WARNING: ADMIN_PASSWORD is still the default. Change it in server/.env\n");
}
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const adminHash = bcrypt.hashSync(ADMIN_PASSWORD, 10);

// ---------- Database ----------
const registrationSchema = new mongoose.Schema(
  {
    reference: { type: String, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    institute: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    referral: { type: String, default: "", trim: true },
    c1: { type: String, enum: COMMITTEES, required: true },
    c2: { type: String, enum: COMMITTEES, required: true },
    type: { type: String, enum: ["individual", "delegation"], default: "individual" },
    count: { type: Number, default: 1 },
    delegates: [{ _id: false, name: String, email: String, c1: String, c2: String }],
    total: { type: Number, default: FEE },
    slip: { file: String, originalName: String, mime: String, size: Number },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
    rejectionReason: { type: String, default: "" },
    reviewedAt: Date,
    reviewedBy: String,
    emailSentAt: Date,
    emailError: { type: String, default: "" },
  },
  { timestamps: true }
);
const Registration = mongoose.model("Registration", registrationSchema);

// ---------- Uploads (payment slips) ----------
const ALLOWED = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/heic": ".heic", "application/pdf": ".pdf" };
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ALLOWED[file.mimetype] || ""}`),
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => cb(null, Boolean(ALLOWED[file.mimetype])),
});

// ---------- App ----------
const app = express();
app.use(cors());
app.use(express.json());

const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v || "");
const pub = (r) => ({
  id: r._id, reference: r.reference, name: r.name, institute: r.institute, city: r.city,
  phone: r.phone, email: r.email, referral: r.referral, c1: r.c1, c2: r.c2, total: r.total,
  type: r.type || "individual", count: r.count || 1, delegates: r.delegates || [],
  hasSlip: Boolean(r.slip?.file), slipName: r.slip?.originalName || "", slipType: r.slip?.mime || "",
  status: r.status, rejectionReason: r.rejectionReason, reviewedAt: r.reviewedAt,
  submittedAt: r.createdAt,
  emailSentAt: r.emailSentAt || null, emailError: r.emailError || "",
});

async function newReference() {
  for (let i = 0; i < 20; i++) {
    const ref = `${REF_PREFIX}-${Math.floor(Math.random() * 90000) + 10000}`;
    if (!(await Registration.exists({ reference: ref }))) return ref;
  }
  throw new Error("Could not create a reference number");
}

app.get("/api/health", (_req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 }));

// Student submits the registration form with the payment slip
app.post("/api/registrations", (req, res) => {
  upload.single("slip")(req, res, async (err) => {
    const cleanup = () => req.file && fs.unlink(req.file.path, () => {});
    if (err) {
      return res.status(400).json({ ok: false, error: err.code === "LIMIT_FILE_SIZE" ? "The payment slip is too large (max 8 MB)." : "Couldn't read the payment slip." });
    }
    try {
      const b = req.body || {};
      const missing = ["name", "institute", "city", "phone", "email", "c1", "c2"].filter((k) => !String(b[k] || "").trim());
      if (missing.length) { cleanup(); return res.status(400).json({ ok: false, error: `Missing: ${missing.join(", ")}` }); }
      if (!isEmail(b.email)) { cleanup(); return res.status(400).json({ ok: false, error: "Enter a valid email." }); }
      if (!COMMITTEES.includes(b.c1) || !COMMITTEES.includes(b.c2) || b.c1 === b.c2) { cleanup(); return res.status(400).json({ ok: false, error: "Pick two different committees." }); }
      if (!req.file) return res.status(400).json({ ok: false, error: "Upload your payment slip (image or PDF)." });

      // Delegation: 3–6 delegates, PKR DELEGATE_FEE each, no delegation fee
      const isDel = b.type === "delegation";
      let delegates = [];
      if (isDel) {
        try { delegates = JSON.parse(b.delegates || "[]"); } catch { delegates = null; }
        if (!Array.isArray(delegates) || delegates.length < DELEGATION_MIN || delegates.length > DELEGATION_MAX) {
          cleanup(); return res.status(400).json({ ok: false, error: `A delegation needs ${DELEGATION_MIN}–${DELEGATION_MAX} delegates.` });
        }
        delegates = delegates.map((d) => ({ name: String(d?.name || "").trim(), email: String(d?.email || "").trim().toLowerCase(), c1: d?.c1, c2: d?.c2 }));
        const bad = delegates.findIndex((d) => !d.name || !isEmail(d.email) || !COMMITTEES.includes(d.c1) || !COMMITTEES.includes(d.c2) || d.c1 === d.c2);
        if (bad !== -1) { cleanup(); return res.status(400).json({ ok: false, error: `Check the details of delegate ${bad + 1}.` }); }
      }
      const count = isDel ? delegates.length : 1;

      const reg = await Registration.create({
        reference: await newReference(),
        name: b.name, institute: b.institute, city: b.city, phone: b.phone, email: b.email,
        referral: b.referral || "", c1: b.c1, c2: b.c2,
        type: isDel ? "delegation" : "individual", count, delegates,
        total: isDel ? count * DELEGATE_FEE : FEE,
        slip: { file: req.file.filename, originalName: req.file.originalname, mime: req.file.mimetype, size: req.file.size },
      });
      res.status(201).json({ ok: true, reference: reg.reference, status: reg.status });
    } catch (e) {
      cleanup();
      console.error(e);
      res.status(500).json({ ok: false, error: "Couldn't save your registration. Try again." });
    }
  });
});

// Student checks their status with reference number + email
app.post("/api/registrations/status", async (req, res) => {
  const { reference, email } = req.body || {};
  const r = await Registration.findOne({ reference: String(reference || "").trim().toUpperCase(), email: String(email || "").trim().toLowerCase() });
  if (!r) return res.status(404).json({ ok: false, error: "No registration found with that reference number and email." });
  res.json({ ok: true, reference: r.reference, name: r.name, status: r.status, rejectionReason: r.rejectionReason, c1: r.c1, c2: r.c2 });
});

// ---------- Admin ----------
app.post("/api/admin/login", async (req, res) => {
  const { username, password } = req.body || {};
  const ok = username === ADMIN_USERNAME && (await bcrypt.compare(String(password || ""), adminHash));
  if (!ok) return res.status(401).json({ ok: false, error: "Wrong username or password." });
  res.json({ ok: true, token: jwt.sign({ sub: username }, JWT_SECRET, { expiresIn: "12h" }), username });
});

function requireAdmin(req, res, next) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : req.query.token;
  try {
    req.admin = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ ok: false, error: "auth" });
  }
}

app.get("/api/admin/registrations", requireAdmin, async (_req, res) => {
  const list = await Registration.find().sort({ createdAt: -1 }).lean();
  res.json({ ok: true, registrations: list.map(pub) });
});

app.get("/api/admin/registrations/:id/slip", requireAdmin, async (req, res) => {
  const r = mongoose.isValidObjectId(req.params.id) && (await Registration.findById(req.params.id));
  if (!r || !r.slip?.file) return res.status(404).json({ ok: false, error: "No slip" });
  res.type(r.slip.mime).sendFile(path.join(UPLOAD_DIR, path.basename(r.slip.file)));
});

// Sends the confirmation + welcome email. Never blocks the approval: errors are saved and shown in the dashboard.
async function emailStudent(r) {
  try {
    await sendConfirmation(r);
    r.emailSentAt = new Date();
    r.emailError = "";
    console.log(`  Confirmation email sent to ${r.email} (${r.reference})`);
  } catch (e) {
    r.emailError = String(e.message || e).slice(0, 300);
    console.error(`  Email to ${r.email} failed:`, r.emailError);
  }
  await r.save();
  return r;
}

app.patch("/api/admin/registrations/:id", requireAdmin, async (req, res) => {
  const { status, reason } = req.body || {};
  if (!["pending", "approved", "rejected"].includes(status)) return res.status(400).json({ ok: false, error: "Bad status" });
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ ok: false, error: "Not found" });
  let r = await Registration.findById(req.params.id);
  if (!r) return res.status(404).json({ ok: false, error: "Not found" });
  const wasApproved = r.status === "approved";
  r.status = status;
  r.rejectionReason = status === "rejected" ? String(reason || "").slice(0, 300) : "";
  r.reviewedAt = status === "pending" ? null : new Date();
  r.reviewedBy = req.admin.sub;
  await r.save();
  // Email only when it becomes approved, and only once per student
  if (status === "approved" && !wasApproved && !r.emailSentAt) r = await emailStudent(r);
  res.json({ ok: true, registration: pub(r) });
});

// Send the confirmation email again (e.g. after fixing the email settings)
app.post("/api/admin/registrations/:id/email", requireAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ ok: false, error: "Not found" });
  let r = await Registration.findById(req.params.id);
  if (!r) return res.status(404).json({ ok: false, error: "Not found" });
  if (r.status !== "approved") return res.status(400).json({ ok: false, error: "Approve the registration first." });
  r = await emailStudent(r);
  res.json({ ok: true, registration: pub(r) });
});

app.use("/api", (_req, res) => res.status(404).json({ ok: false, error: "Not found" }));

// Serve the built website (npm run build in the main folder) from the same address
if (fs.existsSync(path.join(DIST_DIR, "index.html"))) {
  app.use(express.static(DIST_DIR));
  app.get("*", (_req, res) => res.sendFile(path.join(DIST_DIR, "index.html")));
}

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`\n  OVS MUN backend running:  http://localhost:${PORT}`);
      console.log(`  MongoDB connected:        ${MONGODB_URI}`);
      console.log(`  Admin dashboard:          http://localhost:${PORT}/#/admin  (user: ${ADMIN_USERNAME})`);
      console.log(`  Confirmation emails:      ${mailConfigured() ? "ON (" + process.env.SMTP_USER + ")" : "OFF - add SMTP_USER and SMTP_PASS to .env"}\n`);
    });
  })
  .catch((e) => {
    console.error("\n  Could not connect to MongoDB at", MONGODB_URI);
    console.error("  Is MongoDB installed and running? (Windows: Services > MongoDB Server)\n");
    console.error(e.message);
    process.exit(1);
  });
