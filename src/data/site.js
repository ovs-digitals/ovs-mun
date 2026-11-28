// ===================================================================
//  ALL WEBSITE TEXT LIVES HERE.
//  Change names, dates, fees, committees, FAQ and links in this file.
// ===================================================================

export const SITE = {
  name: "OVS MUN '26",
  nameMain: "OVS",
  nameAccent: "MUN '26",
  school: "Olevels Virtual School",
  // Put your logo file in the /public folder and set its name here, e.g. "/logo.png".
  // Leave it empty to show a text badge instead.
  logo: "./ovs-mun-emblem.png",
  heroLogo: "./ovs-mun-logo.png", // big logo shown in the hero
  dates: "21–22 November 2026",
  start: "2026-11-21T09:00:00+05:00", // conference start time, used by the countdown
  email: "ovsmun@gmail.com",
  whatsapp: "+92 327 7771048",
  instagram: "@ovs_mun",
  refPrefix: "OVS26",
  fees: {
    individual: 500, // registration fee for an individual delegate
    delegate: 500, // fee per delegate in a delegation (there is NO delegation fee)
    delegationMin: 3, // smallest delegation
    delegationMax: 6, // largest delegation
  },
  // Registrations are saved by the backend in /server (Node + MongoDB). See README.md.
  ambassadorForms: {
    private: "#", // TODO: link to your Google Form
    school: "#", // TODO: link to your Google Form
  },
  // Payment options shown on the payment step of the registration form.
  payments: [
    {
      method: "EasyPaisa",
      rows: [
        ["Account name", "Waqar Hussain"],
        ["EasyPaisa number", "03222838583"],
      ],
    },
    {
      method: "Allied Bank (ABL)",
      rows: [
        ["Account title", "Olevels Virtual School"],
        ["Account number", "09980010032916420067"],
        ["IBAN", "PK98ABPA0010032916420067"],
      ],
    },
    {
      method: "UK bank transfer (GBP)",
      note: "For applicants paying from abroad. Send the GBP equivalent of your PKR total.",
      rows: [
        ["Account holder", "Olevels Virtual School Ltd"],
        ["Account number", "67256521"],
        ["Sort code", "23-14-70"],
        ["IBAN", "GB64 TRWI 2314 7067 2565 21"],
        ["Swift / BIC", "TRWIGB2LXXX"],
        ["Bank", "Wise Payments Limited, London"],
      ],
    },
  ],
  confirmationMessage: "You will receive a confirmation message via email.",
  agendaPending: "To be announced. Topics and agendas are still being finalised and will be published here once confirmed.",
};

export const TICKER = [
  "OVS MUN '26",
  "Fully virtual conference",
  "UNHRC · UNW · UNSC · PNA · CRISIS",
  "Registrations open",
];

export const NAV_LINKS = [
  { label: "Committees", href: "#committees" },
  { label: "Fees", href: "#fees" },
  { label: "About", href: "#about" },
  { label: "How to register", href: "#how" },
  { label: "Ambassadors", href: "#ambassadors" },
  { label: "FAQ", href: "#faq" },
];

export const HERO = {
  eyebrow: "Online · OVS MUN 2026",
  lines: [
    [{ t: "The world" }],
    [{ t: "is " }, { t: "listening.", c: "gold" }],
    [{ t: "Are you", c: "peri" }],
    [{ t: "ready?", c: "peri" }],
  ],
  text: "Challenge ideas. Inspire change. Experience the power of diplomacy through five dynamic committees. Your voice belongs in the room.",
  primary: "Claim your seat",
  secondary: "Explore committees",
};

// art: which illustration to draw on the folder cover (unw | unsc | pna | unhrc | special)
// agendas: the committee's agenda items, shown in order as "Agenda 1", "Agenda 2" ...
// theme: an optional special theme (used by CRISIS instead of agendas).
// Leave both empty to show "To be announced".
export const COMMITTEES = [
  {
    id: "unhrc",
    file: "File I · UNHRC",
    abbr: "UNHRC",
    name: "United Nations Human Rights Council",
    tags: ["Portfolio", "Countries"],
    art: "unhrc",
    agendas: [
      "The Myanmar Conflict and Related Human Rights Violations.",
      "Mediterranean Sea Border Crossings and Associated Human Rights Concerns.",
    ],
    about:
      "The Human Rights Council is the UN body, created in 2006, responsible for promoting and protecting human rights around the world. It is made up of 47 member states elected by the General Assembly.",
    sim:
      "Delegates represent member states, examine human rights situations and violations, and negotiate resolutions that call for action and accountability.",
  },
  {
    id: "unw",
    file: "File II · UNW",
    abbr: "UNW",
    name: "United Nations Women",
    tags: ["Portfolio", "Countries"],
    art: "unw",
    agendas: [
      "Honour-Based Killings and Gender-Based Violence Against Women and Girls, with a Focus on Legal Accountability.",
      "The Impact of Artificial Intelligence on Gender Equality and Women's Empowerment.",
    ],
    about:
      "UN Women is the United Nations entity established in 2010, dedicated to gender equality and the empowerment of women.",
    sim:
      "Delegates represent the positions of their assigned countries on issues of gender equality. They debate, negotiate and draft recommendations and resolutions.",
  },
  {
    id: "unsc",
    file: "File III · UNSC",
    abbr: "UNSC",
    name: "United Nations Security Council",
    tags: ["Portfolio", "Countries"],
    art: "unsc",
    agendas: [
      "The Spillover Effects of the Israel–Palestine Conflict Across the Middle East.",
      "Reforming the Security Council by Assessing the Use of the Veto and Regional Representation.",
    ],
    about:
      "The Security Council is one of the six principal organs of the United Nations, founded in 1945 under the UN Charter. It has 15 members: 5 permanent and 10 non-permanent.",
    sim:
      "Delegates represent Security Council member states, debate threats to international peace and ongoing crises, and draft resolutions.",
  },
  {
    id: "pna",
    file: "File IV · PNA",
    abbr: "PNA",
    name: "Pakistan National Assembly",
    tags: ["Portfolio", "Characters"],
    art: "pna",
    agendas: [
      "Judicial Failure in Pakistan and the 27th Constitutional Amendment.",
      "Provincial Autonomy in Pakistan.",
    ],
    about:
      "The National Assembly is the lower house of Pakistan's Parliament, made up of Members of the National Assembly (MNAs) elected from constituencies across the country.",
    sim:
      "Delegates take on the roles of MNAs assigned to political parties or constituencies. They take part in parliamentary debate, propose legislation and question members of the opposition.",
  },
  {
    id: "crisis",
    file: "File V · CRISIS",
    abbr: "CRISIS",
    name: "Crisis Committee",
    tags: ["Portfolio", "Characters"],
    art: "special",
    stamp: "Special theme",
    agendas: [],
    theme: "GTA 6 🎮",
    about:
      "A fast-moving crisis committee where the situation changes in real time. Instead of fixed agendas, delegates respond to live updates from the crisis team as the story unfolds.",
    sim:
      "Delegates play characters, send directives and react to breaking developments. Every decision changes what happens next.",
  },
];

export const FEES = {
  heading: "Registration fee",
  title: ["Come alone or ", "bring your team."],
  individual: {
    label: "Individual · 1 person",
    title: "Individual delegate",
    points: ["Register on your own, no team needed.", "PKR 500 per person.", "Pick two committee preferences."],
  },
  delegation: {
    label: "Delegation · 3–6 members",
    title: "Delegation",
    badge: "No delegation fee",
    points: ["Register your institute or group as one team.", "PKR 500 per delegate. The delegation itself is free.", "The head delegate fills in one form for the whole team."],
  },
};

export const PILLARS = [
  { title: "Ideas", text: "Study guides for every committee, sent to delegates by email before the conference.", icon: "bulb" },
  { title: "Dialogue", text: "Live online sessions with speeches, negotiation and caucuses, moderated by experienced chairs.", icon: "chat" },
  { title: "Action", text: "Turn debate into resolutions and directives, and compete for awards in every committee.", icon: "trophy" },
];

export const STATS = [
  { value: 2, label: "Days of sessions" },
  { value: 5, label: "Committees" },
  { value: 100, suffix: "%", label: "Online" },
  { value: 500, label: "PKR per delegate" },
];

export const STEPS = [
  { title: "Fill in the form", text: "Register as an individual delegate, or as a delegation of 3–6 delegates, with two committee preferences each." },
  { title: "Send the fee", text: "Pay PKR 500 per delegate (no delegation fee) by EasyPaisa, Allied Bank transfer or UK bank transfer." },
  { title: "Upload payment screenshot", text: "Attach a screenshot of your payment and submit. You'll get a reference number." },
  { title: "Get confirmed by email", text: "Your seat confirmation and any further registration updates will be sent to you by email." },
];

export const FAQ = [
  { q: "Is the conference fully online?", a: "Yes! OVS MUN 2026 is a fully virtual Model United Nations conference. Participants can join from the comfort of their homes using a laptop or computer and a stable internet connection." },
  { q: "Who can take part?", a: "OVS MUN is open to eligible students. You can register on your own as an individual delegate, or as part of a delegation of 3–6 delegates." },
  { q: "Do I need previous MUN experience?", a: "Not at all! Both beginners and experienced delegates are welcome. OVS MUN provides an opportunity to develop public speaking, debating, diplomacy, negotiation and leadership skills." },
  { q: "How much does it cost?", a: "PKR 500 per delegate. There is no delegation fee, so a delegation pays only PKR 500 for each member (for example PKR 1,500 for 3 delegates)." },
  { q: "Can I register my whole team?", a: "Yes. Choose \"Delegation\" on the registration form. The head delegate fills in one form for 3–6 delegates and makes one payment of PKR 500 per delegate. Delegations are free: there is no extra delegation fee." },
  { q: "How do I register?", a: "Complete the registration form on the OVS MUN website as an individual delegate or as a delegation, provide the required information and submit your payment proof for verification." },
  { q: "How do I pay?", a: "Follow the payment instructions provided on the registration form. Once the payment is completed, upload a clear screenshot or receipt as proof of payment." },
  { q: "How will I know my registration is confirmed?", a: "Once your registration details and payment have been successfully verified, you will receive a confirmation email from the OVS MUN team." },
  { q: "When will I know my committee and portfolio?", a: "Committee and portfolio allocations will be communicated through your registered email address before the conference." },
  { q: "Do I need my camera on, and is there a dress code?", a: "Delegates are expected to keep their cameras switched on during committee sessions and maintain professional conduct. Formal or smart attire is recommended." },
  { q: "Will I get a certificate?", a: "Yes! Delegates who successfully participate in the conference will receive a certificate of participation. Outstanding delegates will also have the opportunity to earn awards and recognition." },
  { q: "What if my payment screenshot is unclear or rejected?", a: "Please contact the OVS MUN team with a clear and valid payment receipt so your payment can be reviewed and verified." },
  { q: "I still have a question. Who do I contact?", a: "Our team is happy to assist you!\nEmail: ovsmun@gmail.com\nWhatsApp: +92 327 7771048\nInstagram: @ovs_mun" },
];

export const pkr = (n) => "PKR " + n.toLocaleString("en-US");
