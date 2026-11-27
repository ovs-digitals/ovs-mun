// Sends the confirmation + welcome email when the admin approves a registration.
// Settings come from .env (see .env.example and README.md).
import nodemailer from "nodemailer";

const env = (k, d = "") => (process.env[k] || d).trim();

export function mailConfigured() {
  return Boolean(env("SMTP_USER") && env("SMTP_PASS"));
}

let transport;
function getTransport() {
  if (!transport) {
    const port = Number(env("SMTP_PORT", "465"));
    transport = nodemailer.createTransport({
      host: env("SMTP_HOST", "smtp.gmail.com"),
      port,
      secure: port === 465,
      auth: { user: env("SMTP_USER"), pass: env("SMTP_PASS").replace(/\s+/g, "") },
    });
  }
  return transport;
}

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function confirmationEmail(r) {
  const event = env("EVENT_NAME", "OVS MUN '26");
  const dates = env("EVENT_DATES", "");
  const contact = env("CONTACT_EMAIL", "ovsmun@gmail.com");
  const group = env("WHATSAPP_GROUP_LINK", "https://chat.whatsapp.com/KxodkWdzNlQ4IlgJN734hh");
  const first = String(r.name || "").split(" ")[0] || "Delegate";

  const subject = `Welcome to ${event}! Your registration is confirmed (${r.reference})`;

  const text = [
    `Dear ${first},`,
    ``,
    `Your payment has been verified and your seat at ${event} is confirmed. Welcome aboard!`,
    ``,
    `Reference number: ${r.reference}`,
    `Name: ${r.name}`,
    `Institute: ${r.institute}`,
    `Committee preferences: 1. ${r.c1}  2. ${r.c2}`,
    dates ? `Conference dates: ${dates} (online)` : `The conference is fully online.`,
    ``,
    `What happens next:`,
    `- Your committee allocation will be sent to you by email before the conference.`,
    `- Study guides and the joining link will be shared closer to the date.`,
    group ? `- Join the OVS MUN WhatsApp community: ${group}` : null,
    ``,
    `Keep this email and your reference number safe.`,
    contact ? `Questions? Reply to this email or write to ${contact}.` : null,
    ``,
    `We can't wait to see you in committee.`,
    `The ${event} Secretariat`,
  ].filter((l) => l !== null).join("\n");

  const row = (k, v) => `<tr><td style="padding:8px 0;color:#6b7280;font-size:14px">${esc(k)}</td><td style="padding:8px 0;font-size:14px;font-weight:600;text-align:right;color:#0b1220">${esc(v)}</td></tr>`;
  const html = `<!doctype html><html><body style="margin:0;background:#eef1f6;font-family:Arial,Helvetica,sans-serif;color:#0b1220">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef1f6;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
  <tr><td style="background:#010417;padding:28px 28px 24px;text-align:center">
    <div style="font-family:Georgia,serif;font-size:26px;letter-spacing:2px;color:#ffffff">${esc(event)}</div>
    <div style="margin-top:6px;font-size:12px;letter-spacing:3px;color:#45d9ff;text-transform:uppercase">Registration confirmed</div>
  </td></tr>
  <tr><td style="padding:28px">
    <p style="font-size:18px;margin:0 0 12px">Dear ${esc(first)},</p>
    <p style="font-size:15px;line-height:1.6;margin:0 0 12px">Your payment has been verified and <b>your seat at ${esc(event)} is confirmed</b>. Welcome aboard!</p>
    <p style="font-size:15px;line-height:1.6;margin:0 0 20px">We're excited to have you join delegates from across the country for two days of debate, diplomacy and new friendships.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;margin-bottom:20px">
      ${row("Reference number", r.reference)}
      ${row("Name", r.name)}
      ${row("Institute", r.institute)}
      ${row("Committee preferences", `1. ${r.c1} · 2. ${r.c2}`)}
      ${row("Conference", dates ? `${dates} · online` : "Online")}
    </table>
    <p style="font-size:15px;font-weight:700;margin:0 0 8px">What happens next</p>
    <ul style="font-size:14px;line-height:1.7;margin:0 0 20px;padding-left:20px;color:#374151">
      <li>Your committee allocation will be emailed to you before the conference.</li>
      <li>Study guides and the joining link will be shared closer to the date.</li>
      ${group ? `<li>Join the OVS MUN WhatsApp community: <a href="${esc(group)}" style="color:#0a7fb0">${esc(group)}</a></li>` : ""}
    </ul>
    ${group ? `<p style="text-align:center;margin:0 0 20px"><a href="${esc(group)}" style="display:inline-block;background:#45d9ff;color:#021024;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:999px">Join the WhatsApp community</a></p>` : ""}
    <p style="font-size:14px;line-height:1.6;color:#374151;margin:0">Keep this email and your reference number safe.${contact ? ` Questions? Just reply to this email or write to <a href="mailto:${esc(contact)}" style="color:#0a7fb0">${esc(contact)}</a>.` : ""}</p>
    <p style="font-size:15px;margin:20px 0 0">See you in committee,<br><b>The ${esc(event)} Secretariat</b></p>
  </td></tr>
</table></td></tr></table></body></html>`;

  return { subject, text, html };
}

export async function sendConfirmation(r) {
  if (!mailConfigured()) throw new Error("Email is not set up (SMTP_USER / SMTP_PASS missing in server/.env)");
  const { subject, text, html } = confirmationEmail(r);
  const fromName = env("MAIL_FROM_NAME", env("EVENT_NAME", "OVS MUN '26"));
  await getTransport().sendMail({
    from: `"${fromName.replace(/"/g, "")}" <${env("SMTP_USER")}>`,
    replyTo: env("CONTACT_EMAIL", "ovsmun@gmail.com"),
    to: r.email,
    subject, text, html,
  });
}
