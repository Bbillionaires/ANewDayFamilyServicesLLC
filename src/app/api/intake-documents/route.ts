import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { siteConfig } from "@/lib/siteConfig";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8MB per file
const MAX_TOTAL_BYTES = 20 * 1024 * 1024; // 20MB total
const MAX_FILES = 5;

const ALLOWED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
];

// Magic-byte signatures, since a browser-reported MIME type can be spoofed.
const SIGNATURES: { type: string; bytes: number[] }[] = [
  { type: "application/pdf", bytes: [0x25, 0x50, 0x44, 0x46] }, // %PDF
  { type: "image/jpeg", bytes: [0xff, 0xd8, 0xff] },
  { type: "image/png", bytes: [0x89, 0x50, 0x4e, 0x47] },
  { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", bytes: [0x50, 0x4b, 0x03, 0x04] }, // .docx (zip)
  { type: "application/msword", bytes: [0xd0, 0xcf, 0x11, 0xe0] }, // legacy .doc
];

function matchesKnownSignature(buffer: Buffer) {
  return SIGNATURES.some((sig) => sig.bytes.every((byte, i) => buffer[i] === byte));
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(req: NextRequest) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "invalid_form" }, { status: 400 });
  }

  const name = String(form.get("name") || "").trim();
  const email = String(form.get("email") || "").trim();
  const phone = String(form.get("phone") || "").trim();
  const referralType = String(form.get("referralType") || "").trim();
  const notes = String(form.get("notes") || "").trim();
  const files = form.getAll("documents").filter((f): f is File => f instanceof File && f.size > 0);

  if (!name || !email) {
    return NextResponse.json({ error: "missing_required_fields" }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  }
  if (files.length === 0) {
    return NextResponse.json({ error: "no_files" }, { status: 400 });
  }
  if (files.length > MAX_FILES) {
    return NextResponse.json({ error: "too_many_files" }, { status: 400 });
  }

  const totalBytes = files.reduce((sum, f) => sum + f.size, 0);
  if (totalBytes > MAX_TOTAL_BYTES) {
    return NextResponse.json({ error: "total_too_large" }, { status: 400 });
  }

  const attachments: { filename: string; content: Buffer }[] = [];
  for (const file of files) {
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: "file_too_large" }, { status: 400 });
    }
    if (file.type && !ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: "invalid_file_type" }, { status: 400 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    if (!matchesKnownSignature(buffer)) {
      return NextResponse.json({ error: "invalid_file_type" }, { status: 400 });
    }
    attachments.push({ filename: file.name || "document", content: buffer });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INTAKE_NOTIFICATION_EMAIL || siteConfig.email;
  const from = process.env.INTAKE_FROM_EMAIL || "intake@anewdayfamilyservices.com";

  if (!apiKey) {
    return NextResponse.json({ status: "not_configured" });
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: `${siteConfig.shortName} Intake <${from}>`,
      to,
      replyTo: email,
      subject: `New intake document upload: ${name}${referralType ? ` — ${referralType}` : ""}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone || "(not provided)"}`,
        `Referral type: ${referralType || "(not specified)"}`,
        "",
        "Notes:",
        notes || "(none)",
        "",
        `Attached documents: ${attachments.map((a) => a.filename).join(", ")}`,
      ].join("\n"),
      attachments,
    });

    if (error) {
      console.error("Intake document email send error:", error);
      return NextResponse.json({ error: "send_failed" }, { status: 502 });
    }

    return NextResponse.json({ status: "sent" });
  } catch (error) {
    console.error("Intake document upload error:", error);
    return NextResponse.json({ error: "send_failed" }, { status: 502 });
  }
}
