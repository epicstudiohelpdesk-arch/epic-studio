import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export async function POST(request: Request) {
  const expectedSecret = process.env.HUGINN_WEBHOOK_SECRET;
  const providedSecret = request.headers.get("x-huginn-secret");

  if (!expectedSecret || providedSecret !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const smtpUser = process.env.FREELANCER_SMTP_USER;
  const smtpPass = process.env.FREELANCER_SMTP_PASS;
  if (!smtpUser || !smtpPass) {
    return NextResponse.json(
      { error: "Freelancer SMTP credentials are not configured." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const rawEmail = typeof body?.email === "string" ? body.email.trim() : "";
    const leadTitle = typeof body?.lead_title === "string" ? body.lead_title.trim() : "";
    const url = typeof body?.url === "string" ? body.url.trim() : "";

    if (!EMAIL_RE.test(rawEmail)) {
      return NextResponse.json({ error: "Invalid recipient email." }, { status: 400 });
    }

    if (/^(noreply|no-reply)@/i.test(rawEmail) || /@example\.com$/i.test(rawEmail)) {
      return NextResponse.json({ skipped: true, reason: "Ignored non-reply/example address." });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT || 465),
      secure: (process.env.SMTP_SECURE ?? "true") === "true",
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const subject = leadTitle
      ? `Freelance Engineering & Design Help — ${leadTitle.slice(0, 70)}`
      : "Freelance Full-Stack & Product Design Support — Subham Das";

    const text = [
      "Hi there,",
      "",
      `I came across your post${leadTitle ? ` ("${leadTitle}")` : ""} and wanted to reach out directly as an independent freelance engineer and product designer.`,
      "",
      "I work directly with founders and product teams (no agency layers) on:",
      "- Web & SaaS products (Next.js, React, Node.js, Python, Go)",
      "- Mobile apps (iOS, Android, React Native, Flutter)",
      "- UI/UX design systems and AI workflow automation",
      "",
      "My most recent work is https://www.epic-studio.in — happy to walk you through the architecture, design system, and shipped work.",
      "",
      "If you're looking for a hands-on freelancer to help ship this cleanly, just reply to this email and we can jump on a quick call or async scope.",
      "",
      "Best,",
      "Subham Das",
      "Recent work: https://www.epic-studio.in",
      `Email: ${smtpUser}`,
      url ? `Ref: ${url}` : "",
    ]
      .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
      .join("\n");

    const info = await transporter.sendMail({
      from: `Subham Das <${smtpUser}>`,
      to: rawEmail,
      replyTo: smtpUser,
      subject,
      text,
    });

    return NextResponse.json({ ok: true, messageId: info.messageId, to: rawEmail });
  } catch (error) {
    console.error("[Huginn Freelancer Outreach Error]", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to send freelancer email." },
      { status: 500 }
    );
  }
}
