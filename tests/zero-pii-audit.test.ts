import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "../src/app/api/intake/route";
import { buildJsonLd, serializeJsonLd } from "../src/lib/json-ld";

const syntheticName = "Synthetic Audit Person";
const syntheticContact = "synthetic-e2e@example.invalid";
const syntheticBrief = "Synthetic scope brief containing no customer information.";
const syntheticSecret = "SYNTHETIC_SECRET_CANARY";

const validPayload = {
  name: syntheticName,
  contact: syntheticContact,
  serviceId: "bug-rescue",
  packageId: "repo-rescue",
  extraHours: 0,
  rush: false,
  scopeBrief: syntheticBrief,
  honeypot: ""
};

let requestCounter = 0;
function makeRequest(payload: unknown, clientKey?: string): Request {
  requestCounter += 1;
  return new Request("http://localhost/api/intake", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": clientKey ?? `198.51.100.${requestCounter}`
    },
    body: JSON.stringify(payload)
  });
}

function collectSourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return collectSourceFiles(path);
    return /\.(?:ts|tsx|js|mjs)$/.test(entry) ? [path] : [];
  });
}

describe("zero PII and structured-data audit", () => {
  const consoleMethods = ["log", "info", "debug", "warn", "error"] as const;
  const consoleSpies: Array<{ mockRestore: () => void }> = [];
  const capturedOutput: string[] = [];
  let stdoutSpy: { mockRestore: () => void };
  let stderrSpy: { mockRestore: () => void };

  beforeEach(() => {
    capturedOutput.length = 0;
    vi.stubEnv("META_PIXEL_ID", "");
    vi.stubEnv("META_CAPI_ACCESS_TOKEN", "");
    vi.stubEnv("N8N_WEBHOOK_URL", "");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));
    for (const method of consoleMethods) {
      const spy = vi.spyOn(console, method).mockImplementation((...args) => {
        capturedOutput.push(args.map(String).join(" "));
      });
      consoleSpies.push(spy);
    }
    stdoutSpy = vi.spyOn(process.stdout, "write").mockImplementation((...args) => {
      capturedOutput.push(String(args[0]));
      return true;
    });
    stderrSpy = vi.spyOn(process.stderr, "write").mockImplementation((...args) => {
      capturedOutput.push(String(args[0]));
      return true;
    });
  });

  afterEach(() => {
    for (const spy of consoleSpies.splice(0)) spy.mockRestore();
    stdoutSpy.mockRestore();
    stderrSpy.mockRestore();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("derives four services and eight THB offers and escapes opening markup", () => {
    const graph = buildJsonLd()["@graph"];
    expect(graph.some((node) => node["@type"] === "ProfessionalService")).toBe(true);
    expect(graph.some((node) => node["@type"] === "OfferCatalog")).toBe(true);
    const serialized = serializeJsonLd();
    expect(JSON.parse(serialized)).toEqual(buildJsonLd());
    expect(serializeJsonLd({ label: "<script>" })).toContain("\\u003cscript>");
    expect(serialized).not.toContain("AggregateRating");

    const catalog = graph.find((node) => node["@type"] === "OfferCatalog") as
      | { itemListElement: Array<{ hasOfferCatalog: { itemListElement: Array<{ priceCurrency: string }> } }> }
      | undefined;
    const serviceNodes = catalog?.itemListElement ?? [];
    expect(serviceNodes).toHaveLength(4);
    const offers = serviceNodes.flatMap((service) => service.hasOfferCatalog.itemListElement);
    expect(offers).toHaveLength(8);
    expect(offers.every((offer) => offer.priceCurrency === "THB")).toBe(true);
  });

  it("scans src server, API and config modules for console logging", () => {
    const root = join(process.cwd(), "src");
    const sourceFiles = collectSourceFiles(root);
    const serverModules = sourceFiles.filter((path) =>
      path.includes(join("src", "app", "api")) ||
      path.includes(join("src", "config")) ||
      path.endsWith(join("src", "lib", "json-ld.ts"))
    );
    const inspected = [...serverModules, join(process.cwd(), "next.config.ts")];
    const violations = inspected.flatMap((path) => {
      const source = readFileSync(path, "utf8");
      return /\bconsole\s*\.\s*(?:log|info|debug|warn|error)\s*\(/.test(source)
        ? [relative(process.cwd(), path)]
        : [];
    });
    expect(violations).toEqual([]);
  });

  it("keeps PII and synthetic secrets out of runtime logs and response bytes for all intake outcomes", async () => {
    const responseBytes: string[] = [];
    const capture = async (response: Response) => {
      responseBytes.push(await response.clone().text());
    };

    await capture(await POST(makeRequest(validPayload)));
    await capture(await POST(makeRequest({ ...validPayload, contact: "x" })));
    await capture(await POST(makeRequest({ ...validPayload, honeypot: "filled" })));

    const repeatedIp = "198.51.100.240";
    for (let index = 0; index < 5; index += 1) {
      await POST(makeRequest(validPayload, repeatedIp));
    }
    await capture(await POST(makeRequest(validPayload, repeatedIp)));
    await capture(await POST(makeRequest({ ...validPayload, rush: true })));

    vi.stubEnv("N8N_WEBHOOK_URL", "https://example.invalid/lead");
    vi.mocked(fetch).mockRejectedValueOnce(new Error(syntheticSecret));
    await capture(await POST(makeRequest(validPayload)));

    vi.stubEnv("META_PIXEL_ID", "SYNTHETIC_PIXEL_ID");
    vi.stubEnv("META_CAPI_ACCESS_TOKEN", syntheticSecret);
    await capture(await POST(makeRequest(validPayload)));

    const observed = [...responseBytes, ...capturedOutput].join("\n");
    for (const sensitiveValue of [syntheticName, syntheticContact, syntheticBrief, syntheticSecret]) {
      expect(observed).not.toContain(sensitiveValue);
    }
  });
});
