import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { canAcceptRushJob } from "../../../data/work-queue";
import { getServerEnv } from "../../../config/env";

const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 5;
const MAX_RATE_KEYS = 10_000;
const rateBuckets = new Map<string, { count: number; expiresAt: number }>();

const intakeSchema = z.object({
  name: z.string().trim().min(1).max(100),
  contact: z.string().trim().min(3).max(200),
  serviceId: z.string().min(1).max(80),
  packageId: z.string().min(1).max(80),
  extraHours: z.number().int().min(0).max(1000),
  rush: z.boolean(),
  scopeBrief: z.string().min(1).max(8000),
  honeypot: z.string().max(200).optional()
});

function consumeRateLimit(key: string, now: number): boolean {
  for (const [storedKey, bucket] of rateBuckets) {
    if (bucket.expiresAt <= now) rateBuckets.delete(storedKey);
  }
  const current = rateBuckets.get(key);
  if (current && current.expiresAt > now) {
    if (current.count >= RATE_LIMIT) return false;
    current.count += 1;
    return true;
  }
  if (rateBuckets.size >= MAX_RATE_KEYS) {
    const oldestKey = rateBuckets.keys().next().value;
    if (oldestKey !== undefined) rateBuckets.delete(oldestKey);
  }
  rateBuckets.set(key, { count: 1, expiresAt: now + RATE_WINDOW_MS });
  return true;
}

function hashValue(value: string): string {
  return createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ message: "Payload too large" }, { status: 413 });
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return NextResponse.json({ message: "Payload too large" }, { status: 413 });
  }

  let untrusted: unknown;
  try {
    untrusted = JSON.parse(rawBody) as unknown;
  } catch {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }
  const parsed = intakeSchema.safeParse(untrusted);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid intake payload" }, { status: 400 });
  }
  const lead = parsed.data;
  if (lead.honeypot && lead.honeypot.length > 0) {
    return NextResponse.json({ message: "Request received" });
  }

  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const remoteKey = hashValue(forwarded || "unknown-client");
  if (!consumeRateLimit(remoteKey, Date.now())) {
    return NextResponse.json({ message: "Too many requests" }, { status: 429 });
  }

  if (lead.rush && !canAcceptRushJob()) {
    return NextResponse.json({ message: "Rush capacity is full", rushAccepted: false }, { status: 409 });
  }

  const env = getServerEnv();
  const normalizedContact = lead.contact.trim().toLowerCase();
  const contactHash = hashValue(normalizedContact);
  const outboundPayload = {
    name: lead.name,
    contact: lead.contact,
    serviceId: lead.serviceId,
    packageId: lead.packageId,
    extraHours: lead.extraHours,
    rush: lead.rush,
    scopeBrief: lead.scopeBrief
  };

  if (env.META_PIXEL_ID && env.META_CAPI_ACCESS_TOKEN) {
    try {
      const metaBody = {
        data: [{
          event_name: "Lead",
          event_time: Math.floor(Date.now() / 1000),
          action_source: "website",
          user_data: { em: [contactHash], external_id: [contactHash] },
          custom_data: { service_id: lead.serviceId, package_id: lead.packageId, rush: lead.rush }
        }],
        access_token: env.META_CAPI_ACCESS_TOKEN
      };
      await fetch(`https://graph.facebook.com/v20.0/${encodeURIComponent(env.META_PIXEL_ID)}/events`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(metaBody),
        signal: AbortSignal.timeout(4000)
      });
    } catch {
      // External analytics failure is non-fatal; never log customer or credential data.
    }
  }

  if (env.N8N_WEBHOOK_URL) {
    try {
      await fetch(env.N8N_WEBHOOK_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(outboundPayload),
        signal: AbortSignal.timeout(4000)
      });
    } catch {
      // CRM delivery failure is non-fatal; never log customer or credential data.
    }
  }

  return NextResponse.json({ message: "รับข้อมูลแล้ว ทีมงานจะติดต่อกลับตามช่องทางที่ให้ไว้", rushAccepted: lead.rush });
}
