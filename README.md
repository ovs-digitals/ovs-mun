# OVS MUN '26 website (React + Vite)

## Run it on your computer (first time)

1. Install **Node.js** (the "LTS" version) from https://nodejs.org
2. Unzip this folder, then open a terminal inside it
   (Windows: open the folder, click the address bar, type `cmd`, press Enter).
3. Run these two commands:

```
npm install
npm run dev
```

4. Open the link it shows (usually http://localhost:5173) in your browser.
   Changes you save in `src/` appear instantly.

## Put it online

```
npm run build
```

This creates a `dist` folder. Upload everything inside `dist` to your host
(Netlify drag-and-drop, Vercel, Hostinger/cPanel `public_html`, GitHub Pages).
A ready-built `dist` folder is already included.

## Where to change things

| What | File |
|---|---|
| All text: name, dates, fees, payment details, committees and agendas, FAQ, email, links | `src/data/site.js` |
| Your logo | `public/ovs-mun-logo.png` (hero) and `public/ovs-mun-emblem.png` (navbar), set in `src/data/site.js` |
| Colours and fonts (navy, silver, cyan, Cinzel serif) | top of `src/styles/theme-ovs.css` |
| Committee folder pictures | `src/components/FolderArt.jsx` |

## Folder structure

```
src/
  main.jsx            app start
  App.jsx             page layout + routes
  data/site.js        ALL website text
  components/         Navbar, Ticker (gold running banner), Hero, Committees,
                      FolderCard, CommitteeDossier (opening folder), Fees, About,
                      HowToRegister, Ambassadors, FAQ, CTA, Footer ...
  pages/              Home, Register, Status (email message), Admin (also opens from Login)
  lib/api.js          website <-> backend (and demo mode)
server/
  server.js           backend: Express + MongoDB, slip uploads, admin login
  mailer.js           confirmation + welcome email (text is here)
  .env.example        settings (copy to .env)
  uploads/            payment slips are saved here
  hooks/              scroll reveal + countdown
  styles/             global.css, app.css
```

## Backend (Node + MongoDB): registrations, payment slips, admin approval

How it works:

1. A student fills in the Register form and uploads the payment slip.
   They see: "You will receive a confirmation message via email." Status: **Pending review**.
2. The admin logs in at **/#/admin**, opens the slip, and presses **Approve** or **Reject**
   (with a reason).
3. On **Approve** the student automatically gets the confirmation + welcome email
   (with the WhatsApp community link). Only approved students are confirmed.

Everything is saved in MongoDB (database `ovs-mun`, collection `registrations`).
Slip files are saved in `server/uploads/`.

### Run it on Windows (first time)

**1. Install the tools (once)**
- **Node.js** LTS: https://nodejs.org
- **MongoDB Community Server**: https://www.mongodb.com/try/download/community
  Choose Windows, MSI. During setup keep **"Install MongoD as a Service"** ticked,
  and tick **MongoDB Compass** (a viewer for your data). MongoDB then runs by itself
  at `mongodb://127.0.0.1:27017`.

**2. Set up the backend (once)**
Open a terminal in the `ovs-mun\server` folder and run:
```
npm install
copy .env.example .env
notepad .env
```
In `.env` change `ADMIN_USERNAME`, `ADMIN_PASSWORD` and `JWT_SECRET`, then save.

**3. Set up the website (once)**
Open a terminal in the `ovs-mun` folder and run:
```
npm install
```

### Every day: start it

Terminal 1, in `ovs-mun\server`:
```
npm run dev
```
It should say "MongoDB connected". Leave it open.

Terminal 2, in `ovs-mun`:
```
npm run dev
```
Open the link it shows (e.g. http://localhost:5173).

- Website: http://localhost:5173
- Admin dashboard: http://localhost:5173/#/admin (username + password from `server\.env`)
- The navbar **Login** link also opens the admin login.

### Confirmation + welcome email (sent automatically on Approve)

When the admin presses **Approve**, the student gets an email: "Your registration is
confirmed" with their reference number, committees, dates and a welcome message.
The dashboard shows "Email sent" for each approved student, with a **Send again**
button. If the email fails, the approval still counts; fix the settings and press **Send now**.
The email text is in `server/mailer.js`.

**Gmail setup (once):**
1. Use the Gmail account that should send the emails (e.g. the OVS MUN Gmail).
2. Turn on **2-Step Verification**: https://myaccount.google.com/security
3. Open **App passwords**: https://myaccount.google.com/apppasswords
   Name it "OVS MUN website" and press Create. Google shows a **16-letter password**. Copy it.
4. In `server\.env` fill in:
   ```
   SMTP_USER=ovsmun@gmail.com
   SMTP_PASS=abcd efgh ijkl mnop
   CONTACT_EMAIL=ovsmun@gmail.com
   EVENT_DATES=21-22 November 2026
   WHATSAPP_GROUP_LINK=https://chat.whatsapp.com/KxodkWdzNlQ4IlgJN734hh
   ```
5. Restart the backend (Ctrl+C, then `npm run dev`). It should say "Confirmation emails: ON".

Use the App password, not your normal Gmail password (Gmail blocks that).
Gmail can send about 500 emails a day, which is plenty for registrations.

### Run as one site (like on a real server)

In `ovs-mun`: `npm run build`. Then in `ovs-mun\server`: `npm start`.
Now everything (website + backend) is on **http://localhost:4000**.
To put it online, use a host that runs Node.js (a VPS, Render, Railway…) and
**MongoDB Atlas** (free cloud MongoDB): paste the Atlas link into `MONGODB_URI` in `.env`.
Simple file hosts (Netlify drop, cPanel public_html) can't run the backend.

### If something doesn't work
- "Could not connect to MongoDB": open Windows **Services**, find **MongoDB Server**, press Start.
- "Can't reach the server" on the website: the backend terminal isn't running (`npm run dev` in `server`).
- Forgot the admin password: change it in `server\.env` and restart the backend.

### Online demo

`VITE_DEMO=1 npm run build` makes a demo build that needs no backend (sample data,
admin login `admin` / `ovs-admin`). Don't use it for the real site.

## Before going live

- Change `ADMIN_USERNAME`, `ADMIN_PASSWORD` and `JWT_SECRET` in `server/.env`.
- Set up the Gmail App password in `server/.env` so approved students get their email.
- Replace the placeholders in `src/data/site.js`: contact email and ambassador form links.
- Committee agendas: fill in `agenda` for each committee in `src/data/site.js` once confirmed.
