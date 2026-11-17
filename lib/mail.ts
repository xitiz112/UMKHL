import "server-only";
import nodemailer from "nodemailer";

/** Sends a notification email if SMTP is configured; silently no-ops otherwise. */
export async function sendMail(opts: { subject: string; text: string; replyTo?: string; to?: string }) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM, MAIL_TO } = process.env;
  if (!SMTP_HOST) return { sent: false };
  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: Number(SMTP_PORT) === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    });
    await transporter.sendMail({
      from: MAIL_FROM || "UMKHL Website <no-reply@umkhl.com>",
      to: opts.to || MAIL_TO || "contact@umkhl.com",
      subject: opts.subject,
      text: opts.text,
      replyTo: opts.replyTo,
    });
    return { sent: true };
  } catch (err) {
    console.error("[mail] failed:", err);
    return { sent: false };
  }
}
