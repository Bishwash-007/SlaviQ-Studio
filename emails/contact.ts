import type { ContactInput } from "@/lib/validation/contact";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const shell = (body: string) => `<!doctype html><html><body style="margin:0;background:#0a0a0b;padding:40px 16px;font-family:Helvetica,Arial,sans-serif;color:#ece8e1">
<table role="presentation" width="100%" style="max-width:560px;margin:0 auto"><tr><td>
<p style="font-size:22px;font-weight:600;margin:0 0 32px">SlaviQ<span style="color:#c8ff3d">.</span></p>
${body}
</td></tr></table></body></html>`;

const row = (label: string, value: string) =>
  `<tr><td style="padding:10px 0;border-bottom:1px solid #2a2a2e;color:#8d8a85;width:120px;vertical-align:top">${label}</td><td style="padding:10px 0;border-bottom:1px solid #2a2a2e">${value}</td></tr>`;

/** Sent to the studio inbox when someone submits a brief. */
export function notificationEmail(d: ContactInput) {
  const subject = `New brief: ${d.name}${d.company ? ` (${d.company})` : ""}`;
  const html = shell(`<h1 style="font-size:28px;line-height:1.1;margin:0 0 24px">New project brief</h1>
<table role="presentation" width="100%" style="border-collapse:collapse;font-size:15px">
${row("Name", esc(d.name))}
${row("Email", `<a href="mailto:${esc(d.email)}" style="color:#c8ff3d">${esc(d.email)}</a>`)}
${row("Company", esc(d.company || "—"))}
${row("Services", esc(d.services.join(", ")))}
${row("Budget", esc(d.budget))}
</table>
<p style="font-size:15px;line-height:1.6;white-space:pre-wrap;margin:24px 0 0">${esc(d.message)}</p>`);
  const text = `New project brief\n\nName: ${d.name}\nEmail: ${d.email}\nCompany: ${d.company || "—"}\nServices: ${d.services.join(", ")}\nBudget: ${d.budget}\n\n${d.message}`;
  return { subject, html, text };
}

/** Sent back to the visitor to confirm we received their brief. */
export function autoReplyEmail(d: ContactInput) {
  const first = d.name.split(" ")[0];
  const subject = "Got it — we'll be in touch soon";
  const html = shell(`<h1 style="font-size:28px;line-height:1.1;margin:0 0 24px">Thanks, ${esc(first)}.</h1>
<p style="font-size:16px;line-height:1.6;margin:0 0 16px">Your brief landed safely. A senior member of the team will read it properly and reply within two working days, usually sooner.</p>
<p style="font-size:16px;line-height:1.6;margin:0 0 16px">If anything changes in the meantime, just reply to this email.</p>
<p style="font-size:16px;line-height:1.6;margin:32px 0 0;color:#8d8a85">— The SlaviQ Studio team</p>`);
  const text = `Thanks, ${first}.\n\nYour brief landed safely. A senior member of the team will read it properly and reply within two working days, usually sooner.\n\nIf anything changes in the meantime, just reply to this email.\n\n— The SlaviQ Studio team`;
  return { subject, html, text };
}
