"use server";

import { z } from "zod";
import { db, schema } from "@/lib/db";
import { fromAddress, sendEmail, TEST_SENDER } from "@/lib/email";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { contactSchema, type ContactResult } from "@/lib/validation/contact";
import { autoReplyEmail, notificationEmail } from "@/emails/contact";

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

  // At most 5 briefs per visitor per 10 minutes, to stop floods of spam.
  const visitor = await clientKey();
  if (visitor && !(await rateLimit(`contact:${visitor}`, 5, 600))) {
    return { ok: false, error: "That's a lot of briefs in a short time. Please wait a few minutes and try again." };
  }

  // Save first, so a brief is never lost if email delivery fails.
  try {
    await db.insert(schema.lead).values({
      name: data.name,
      email: data.email,
      company: data.company || null,
      services: data.services,
      budget: data.budget,
      message: data.message,
    });
  } catch (err) {
    console.error("Contact form: saving the lead failed", err);
    return { ok: false, error: "Something went wrong sending your brief. Please try again." };
  }

  const to = process.env.CONTACT_EMAIL;
  if (!to || !process.env.RESEND_API_KEY) {
    console.error("Contact form: RESEND_API_KEY or CONTACT_EMAIL is not set; lead saved without email.");
    return { ok: true };
  }

  try {
    const note = notificationEmail(data);
    await sendEmail({ to, replyTo: data.email, fromName: "SlaviQ Website", ...note });
  } catch (err) {
    // The lead is saved and visible in the admin inbox, so the visitor still succeeded.
    console.error("Contact form: notification email failed", err);
  }

  // Resend's test sender can only deliver to the account owner, so the
  // auto-reply waits until a verified domain is configured.
  if (fromAddress() !== TEST_SENDER) {
    try {
      await sendEmail({ to: data.email, replyTo: to, ...autoReplyEmail(data) });
    } catch (err) {
      console.error("Contact form: auto-reply failed", err);
    }
  }

  return { ok: true };
}
