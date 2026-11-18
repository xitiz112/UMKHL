"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { sendMail } from "@/lib/mail";

const OFFICES = ["Kathmandu Head Office", "Taplejung Site Office"] as const;
const FIELDS = ["name", "email", "phone", "office", "message"];

export type ContactState = { ok: boolean; message: string; errors?: Record<string, string>; values?: Record<string, string> } | null;

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(150),
  phone: z
    .string()
    .trim()
    .max(30)
    .regex(/^[+\d\s()-]*$/, "Please enter a valid phone number")
    .optional()
    .or(z.literal("")),
  office: z.enum(OFFICES, { message: "Please choose an office" }),
  message: z.string().trim().min(10, "Message should be at least 10 characters").max(5000),
});

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot: real users never fill this hidden field.
  if (formData.get("company_website")) return { ok: true, message: "Thank you! Your message has been sent." };

  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
  const limit = rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.ok) {
    const values = Object.fromEntries(FIELDS.map((k) => [k, String(formData.get(k) ?? "")]));
    return { ok: false, message: "Too many messages. Please try again in a few minutes.", values };
  }

  const raw = Object.fromEntries(FIELDS.map((k) => [k, String(formData.get(k) ?? "")]));
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { ok: false, message: "Please correct the highlighted fields.", errors, values: raw };
  }

  const { office, ...d } = parsed.data;
  const subject = `${office} inquiry`;
  // Saving to the database is best-effort while the site runs on static content; the email still goes out.
  await prisma.contactMessage.create({ data: { ...d, subject, phone: d.phone || null, ip } }).catch((e) => console.error("Contact message not saved:", e));
  await sendMail({
    subject: `[Website] ${subject}`,
    replyTo: d.email,
    text: `Name: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone || "-"}\nOffice: ${office}\n\n${d.message}`,
  });
  return { ok: true, message: "Thank you! Your message has been sent. We'll get back to you soon." };
}
