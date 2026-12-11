import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "../src/app/api/intake/route";

const validPayload = {
  name: "Synthetic Test User",
  contact: "synthetic@example.invalid",
  serviceId: "bug-rescue",
  packageId: "repo-rescue",
  extraHours: 0,
  rush: false,
  scopeBrief: "Synthetic scope brief",
  honeypot: ""
};

let ipCounter = 0;
function request(payload: unknown, ip?: string): Request {
  ipCounter += 1;
  return new Request("http://localhost/api/intake", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": ip ?? `198.51.100.${ipCounter}`
    },
    body: JSON.stringify(payload)
  });
}

describe("intake API", () => {
  beforeEach(() => {
    vi.stubEnv("META_PIXEL_ID", "");
    vi.stubEnv("META_CAPI_ACCESS_TOKEN", "");
    vi.stubEnv("N8N_WEBHOOK_URL", "");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("accepts a valid lead with empty optional integrations", async () => {
    const response = await POST(request(validPayload));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ rushAccepted: false });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("rejects invalid schema and oversized payloads", async () => {
    const invalid = await POST(request({ ...validPayload, contact: "x" }));
    expect(invalid.status).toBe(400);
    const oversized = await POST(new Request("http://localhost/api/intake", {
      method: "POST",
      headers: { "x-forwarded-for": "198.51.100.201" },
      body: JSON.stringify({ ...validPayload, scopeBrief: "x".repeat(17_000) })
    }));
    expect(oversized.status).toBe(413);
  });

  it("silently accepts honeypot submissions without external calls", async () => {
    const response = await POST(request({ ...validPayload, honeypot: "filled" }));
    expect(response.status).toBe(200);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("enforces five requests per sixty seconds per synthetic client IP", async () => {
    const ip = "198.51.100.220";
    for (let index = 0; index < 5; index += 1) {
      expect((await POST(request(validPayload, ip))).status).toBe(200);
    }
    expect((await POST(request(validPayload, ip))).status).toBe(429);
  });

  it("re-checks rush capacity on the server", async () => {
    const response = await POST(request({ ...validPayload, rush: true }));
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ rushAccepted: false });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("sends Meta CAPI credential in JSON body and hashes contact data", async () => {
    vi.stubEnv("META_PIXEL_ID", "SYNTHETIC_PIXEL_ID");
    vi.stubEnv("META_CAPI_ACCESS_TOKEN", "SYNTHETIC_CREDENTIAL_CANARY");
    await POST(request(validPayload));
    const call = vi.mocked(fetch).mock.calls[0];
    expect(call?.[0]).toBeDefined();
    expect(String(call?.[0])).not.toContain("SYNTHETIC_CREDENTIAL_CANARY");
    expect(String(call?.[0])).not.toContain("access_token=");
    expect(String(call?.[1]?.body)).toContain("SYNTHETIC_CREDENTIAL_CANARY");
    expect(String(call?.[1]?.body)).not.toContain(validPayload.contact);
    expect(call?.[1]?.signal).toBeDefined();
  });

  it("forwards intake to configured webhook and tolerates external failure without logging PII", async () => {
    vi.stubEnv("N8N_WEBHOOK_URL", "https://example.invalid/webhook");
    const log = vi.spyOn(console, "log");
    const warn = vi.spyOn(console, "warn");
    const error = vi.spyOn(console, "error");
    vi.mocked(fetch).mockRejectedValueOnce(new Error("SYNTHETIC_CREDENTIAL_CANARY"));
    const response = await POST(request(validPayload));
    expect(response.status).toBe(200);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(log).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it("returns a controlled validation error for malformed JSON", async () => {
    const response = await POST(new Request("http://localhost/api/intake", {
      method: "POST",
      headers: { "x-forwarded-for": "198.51.100.230" },
      body: "{"
    }));
    expect(response.status).toBe(400);
  });
});
