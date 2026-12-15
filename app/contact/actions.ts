"use server";

import { Resend } from "resend";
import { z } from "zod";
import { contactSchema, type ContactResult } from "@/lib/validation/contact";
import { autoReplyEmail, notificationEmail } from "@/emails/contact";

const TEST_SENDER = "onboarding@resend.dev";
const MIN_FILL_MS = 3000;

export async function sendBrief(input: unknown): Promise<ContactResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }
  const data = parsed.data;

  // Bots fill the honeypot or submit instantly. Pretend it worked so they move on.
  if (data.website || Date.now() - data.startedAt < MIN_FILL_MS) return { ok: true };

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL;
  if (!apiKey || !to) {
    console.error("Contact form: RESEND_API_KEY or CONTACT_EMAIL is not set.");
    return { ok: false, error: "Our inbox isn't connected yet. Please email us directly instead." };
  }

  const from = process.env.CONTACT_FROM_EMAIL || TEST_SENDER;
  const resend = new Resend(apiKey);

  const note = notificationEmail(data);
  const { error } = await resend.emails.send({
    from: `SlaviQ Website <${from}>`,
    to,
    replyTo: data.email,
    subject: note.subject,
    html: note.html,
    text: note.text,
  });
  if (error) {
    console.error("Contact form: Resend failed", error);
    return { ok: false, error: "Something went wrong sending your brief. Please try again." };
  }

  // Resend's test sender can only deliver to the account owner, so the
  // auto-reply waits until a verified domain is configured.
  if (from !== TEST_SENDER) {
    const reply = autoReplyEmail(data);
    const { error: replyError } = await resend.emails.send({
      from: `SlaviQ Studio <${from}>`,
      to: data.email,
      replyTo: to,
      subject: reply.subject,
      html: reply.html,
      text: reply.text,
    });
    if (replyError) console.error("Contact form: auto-reply failed", replyError);
  }

  return { ok: true };
}
