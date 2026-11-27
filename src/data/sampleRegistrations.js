// Made-up students for the online demo only (VITE_DEMO=1). Not used with the real backend.
const rows = [
  ["OVS26-48211", "2026-11-02T10:14:00+05:00", "Ayesha Khan", "Beaconhouse School System", "Lahore", "0300 1234567", "ayesha.khan@example.com", "UNSC", "UNHRC", "approved", "", "EasyPaisa"],
  ["OVS26-33070", "2026-11-03T16:40:00+05:00", "Muhammad Hamza", "The City School", "Karachi", "0321 7654321", "hamza.m@example.com", "CRISIS", "UNSC", "approved", "AMB-ALI", "Allied Bank"],
  ["OVS26-59124", "2026-11-04T09:05:00+05:00", "Fatima Zahra", "Lahore Grammar School", "Lahore", "0333 2223344", "fatima.z@example.com", "UNW", "UNHRC", "pending", "", "EasyPaisa"],
  ["OVS26-11885", "2026-11-05T19:22:00+05:00", "Ali Raza", "Roots Millennium", "Islamabad", "0345 9988776", "ali.raza@example.com", "PNA", "CRISIS", "approved", "", "EasyPaisa"],
  ["OVS26-77402", "2026-11-06T13:31:00+05:00", "Zainab Ahmed", "Karachi Grammar School", "Karachi", "0312 4455667", "zainab.a@example.com", "UNHRC", "UNW", "pending", "AMB-ALI", "Allied Bank"],
  ["OVS26-26593", "2026-11-07T11:48:00+05:00", "Hassan Ali Shah", "Aitchison College", "Lahore", "0301 1122334", "hassan.shah@example.com", "UNSC", "PNA", "approved", "", "Allied Bank"],
  ["OVS26-60347", "2026-11-08T20:10:00+05:00", "Maryam Siddiqui", "Froebel's International School", "Islamabad", "0334 5566778", "maryam.s@example.com", "UNW", "UNSC", "rejected", "", "EasyPaisa"],
  ["OVS26-94718", "2026-11-09T08:57:00+05:00", "Usman Tariq", "Olevels Virtual School", "Faisalabad", "0300 8899001", "usman.t@example.com", "CRISIS", "PNA", "approved", "OVS-STAFF", "EasyPaisa"],
  ["OVS26-38152", "2026-11-10T15:26:00+05:00", "Hira Malik", "Bahria College", "Rawalpindi", "0322 6677889", "hira.malik@example.com", "UNHRC", "CRISIS", "pending", "", "EasyPaisa"],
  ["OVS26-52036", "2026-11-11T17:44:00+05:00", "Abdullah Yousaf", "Lahore University of Management Sciences", "Lahore", "0311 2233445", "abdullah.y@example.com", "PNA", "UNSC", "approved", "", "Allied Bank"],
  ["OVS26-81269", "2026-11-12T12:03:00+05:00", "Sana Javed", "Army Public School", "Peshawar", "0346 7788990", "sana.j@example.com", "UNW", "PNA", "pending", "", "EasyPaisa"],
  ["OVS26-44675", "2026-11-13T21:15:00+05:00", "Bilal Ahmed", "Olevels Virtual School", "Multan", "0302 3344556", "bilal.ahmed@example.com", "UNSC", "CRISIS", "pending", "OVS-STAFF", "Allied Bank"],
];

export const SAMPLE_REGISTRATIONS = rows.map(([reference, submittedAt, name, institute, city, phone, email, c1, c2, status, referral, method]) => ({
  id: reference, reference, submittedAt, name, institute, city, phone, email, c1, c2, referral, method,
  total: 500, hasSlip: true, slipName: `${method.toLowerCase().replace(/ /g, "-")}-receipt.png`, slipType: "image/png", slipData: "",
  status, rejectionReason: status === "rejected" ? "Amount on the slip is PKR 300, not PKR 500." : "",
  reviewedAt: status === "pending" ? null : submittedAt,
  emailSentAt: status === "approved" ? submittedAt : null, emailError: "",
}));

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Draws a fake payment receipt so the demo has something to show
export function demoSlip(r) {
  const amount = r.status === "rejected" ? "300.00" : "500.00";
  const easy = (r.method || "EasyPaisa") === "EasyPaisa";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="560" viewBox="0 0 360 560">
<rect width="360" height="560" fill="#f4f6f8"/>
<rect width="360" height="110" fill="${easy ? "#1fa96b" : "#0b3d91"}"/>
<text x="24" y="50" font-family="Arial" font-size="22" font-weight="700" fill="#fff">${easy ? "easypaisa" : "Allied Bank"}</text>
<text x="24" y="80" font-family="Arial" font-size="14" fill="#e6fff3">Transaction successful</text>
<circle cx="180" cy="160" r="30" fill="${easy ? "#1fa96b" : "#0b3d91"}"/><path d="M166 160l10 10 20-20" stroke="#fff" stroke-width="5" fill="none"/>
<text x="180" y="230" text-anchor="middle" font-family="Arial" font-size="15" fill="#555">Amount sent</text>
<text x="180" y="266" text-anchor="middle" font-family="Arial" font-size="32" font-weight="700" fill="#111">Rs. ${amount}</text>
${[["To", easy ? "Waqar Hussain" : "Olevels Virtual School"], ["Account", easy ? "0322 2838583" : "...0067"], ["From", r.name], ["Date", new Date(r.submittedAt).toLocaleDateString("en-GB")], ["Transaction ID", String(r.reference).replace(/\D/g, "") + "7731"]]
    .map(([k, v], i) => `<text x="24" y="${320 + i * 40}" font-family="Arial" font-size="13" fill="#777">${esc(k)}</text><text x="336" y="${320 + i * 40}" text-anchor="end" font-family="Arial" font-size="14" fill="#111">${esc(v)}</text>`).join("")}
<text x="180" y="536" text-anchor="middle" font-family="Arial" font-size="11" fill="#aaa">Sample receipt for the demo</text>
</svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
