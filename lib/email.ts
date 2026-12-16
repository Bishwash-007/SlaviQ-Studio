import "server-only";
import { Resend } from "resend";

export const TEST_SENDER = "onboarding@resend.dev";

/** Sender address; Resend's test sender until a domain is verified. */
export const fromAddress = () => process.env.CONTACT_FROM_EMAIL || TEST_SENDER;

let client: Resend | null = null;
export function resend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("RESEND_API_KEY is not set");
  return (client ??= new Resend(key));
}

type Mail = { to: string; subject: string; html: string; text: string; replyTo?: string; fromName?: string };

export async function sendEmail({ fromName = "SlaviQ Studio", ...mail }: Mail) {
  const { error } = await resend().emails.send({ from: `${fromName} <${fromAddress()}>`, ...mail });
  if (error) throw new Error(`Resend: ${error.message}`);
}
