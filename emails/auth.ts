import { button, esc, shell } from "./layout";

/** First email a new teammate gets: set a password to activate the account. */
export function inviteEmail(name: string, url: string) {
  const subject = "You're invited to the SlaviQ Studio admin";
  const html = shell(`<h1 style="font-size:28px;line-height:1.1;margin:0 0 24px">Welcome aboard, ${esc(name.split(" ")[0])}.</h1>
<p style="font-size:16px;line-height:1.6;margin:0 0 28px">You've been given access to the SlaviQ Studio admin. Set a password to activate your account. The link works for 48 hours.</p>
${button(url, "Set your password")}
<p style="font-size:13px;line-height:1.6;margin:28px 0 0;color:#8d8a85">If the button doesn't work, paste this link into your browser:<br>${esc(url)}</p>`);
  const text = `You've been given access to the SlaviQ Studio admin.\n\nSet a password to activate your account (link valid for 48 hours):\n${url}`;
  return { subject, html, text };
}

export function resetEmail(url: string) {
  const subject = "Reset your SlaviQ admin password";
  const html = shell(`<h1 style="font-size:28px;line-height:1.1;margin:0 0 24px">Reset your password</h1>
<p style="font-size:16px;line-height:1.6;margin:0 0 28px">Someone asked to reset the password for your SlaviQ Studio admin account. If that was you, choose a new one below. If not, you can ignore this email.</p>
${button(url, "Choose a new password")}
<p style="font-size:13px;line-height:1.6;margin:28px 0 0;color:#8d8a85">If the button doesn't work, paste this link into your browser:<br>${esc(url)}</p>`);
  const text = `Reset your SlaviQ admin password:\n${url}\n\nIf you didn't ask for this, ignore this email.`;
  return { subject, html, text };
}
