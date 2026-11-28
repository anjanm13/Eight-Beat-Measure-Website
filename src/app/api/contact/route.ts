import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";

export const runtime = "nodejs";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  eventType: z.string().trim().min(1, "Please select an event type").max(80),
  date: z.string().trim().max(40).optional().default(""),
  message: z.string().trim().min(5, "Please include a brief message").max(4000),
  website: z.string().optional().default(""),
});

const EVENT_TYPE_LABELS: Record<string, string> = {
  concert: "Public Concert",
  private: "Private Event",
  corporate: "Corporate / Conference",
  campus: "Campus Event",
  other: "Other",
};

// Simple in-memory rate limit: max 5 requests per 15 minutes per IP
const rateMap = new Map<string, number[]>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateMap.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (timestamps.length >= MAX_REQUESTS) {
    rateMap.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateMap.set(ip, timestamps);
  return false;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many booking requests from this network. Please wait a few minutes or email business@8beat.org." },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check all required fields." },
      { status: 400 }
    );
  }

  // Honeypot trap for spam bots
  if (parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const { name, email, eventType, date, message } = parsed.data;
  const eventLabel = EVENT_TYPE_LABELS[eventType] || eventType;
  const toEmail = process.env.CONTACT_TO_EMAIL || "business@8beat.org";
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL ||
    process.env.SMTP_USER ||
    "Eight Beat Measure <bookings@8beat.org>";

  const subject = `[8beat.org Booking] ${eventLabel} — ${name}`;
  const textBody = [
    `New booking inquiry submitted via 8beat.org`,
    ``,
    `Name: ${name}`,
    `Email: ${email}`,
    `Event Type: ${eventLabel}`,
    `Event Date: ${date || "Not specified"}`,
    ``,
    `Message:`,
    message,
  ].join("\n");

  const htmlBody = `
    <div style="font-family: system-ui, sans-serif; line-height: 1.6; color: #111; max-width: 600px;">
      <h2 style="margin: 0 0 12px; color: #f76902;">New Booking Inquiry — Eight Beat Measure</h2>
      <table style="border-collapse: collapse; width: 100%; margin-bottom: 16px;">
        <tr><td style="padding: 6px 0; font-weight: 600; width: 120px;">Name:</td><td>${escapeHtml(name)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">Email:</td><td><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">Event Type:</td><td>${escapeHtml(eventLabel)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 600;">Event Date:</td><td>${escapeHtml(date || "Not specified")}</td></tr>
      </table>
      <div style="padding: 14px; background: #f6f6f6; border-left: 3px solid #f76902; white-space: pre-wrap;">${escapeHtml(message)}</div>
    </div>
  `;

  // Option 1: Resend API
  if (process.env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject,
        text: textBody,
        html: htmlBody,
      }),
    });

    if (!res.ok) {
      console.error("Resend email error:", await res.text());
      return NextResponse.json(
        { error: "Unable to deliver your message right now. Please email business@8beat.org directly." },
        { status: 502 }
      );
    }
    return NextResponse.json({ ok: true });
  }

  // Option 2: SMTP (e.g., Google Workspace / Gmail App Password)
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: fromEmail,
        to: toEmail,
        replyTo: email,
        subject,
        text: textBody,
        html: htmlBody,
      });

      return NextResponse.json({ ok: true });
    } catch (err) {
      console.error("SMTP sendMail error:", err);
      return NextResponse.json(
        { error: "Unable to deliver your message right now. Please email business@8beat.org directly." },
        { status: 502 }
      );
    }
  }

  // Fallback when email relay isn't configured yet
  console.warn("[Booking Form] No RESEND_API_KEY or SMTP_* configured. Logged inquiry:", {
    toEmail,
    name,
    email,
    eventLabel,
    date,
    message,
  });

  if (process.env.NODE_ENV !== "production") {
    return NextResponse.json({ ok: true, mode: "dev-logged" });
  }

  return NextResponse.json(
    {
      error:
        "Booking email delivery is not configured yet on this server. Please email business@8beat.org directly.",
    },
    { status: 503 }
  );
}
