/** Brand accent (matches --color-signal in app/globals.css). */
export const ACCENT = "#fe0000";

export const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Dark email frame with the SlaviQ text mark. */
export const shell = (body: string) => `<!doctype html><html><body style="margin:0;background:#0a0a0b;padding:40px 16px;font-family:Helvetica,Arial,sans-serif;color:#ece8e1">
<table role="presentation" width="100%" style="max-width:560px;margin:0 auto"><tr><td>
<p style="font-size:22px;font-weight:600;margin:0 0 32px">SlaviQ<span style="color:${ACCENT}">.</span></p>
${body}
</td></tr></table></body></html>`;

export const button = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:${ACCENT};color:#0a0a0b;text-decoration:none;font-weight:600;padding:14px 24px;border-radius:999px">${esc(label)}</a>`;
