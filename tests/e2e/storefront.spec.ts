import { expect, test } from "@playwright/test";

test("mobile production storefront, metadata, headers and JSON-LD are valid", async ({ page }) => {
  const pageErrors: string[] = [];
  const policyViolations: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && message.text().includes("Content Security Policy")) {
      policyViolations.push(message.text());
    }
  });

  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("#main-content")).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);

  const headers = response?.headers() ?? ({} as Record<string, string>);
  const policy = headers["content-security-policy"] ?? "";
  for (const directive of [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ]) {
    expect(policy).toContain(directive);
  }
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["permissions-policy"]).toContain("camera=()");
  expect(headers["permissions-policy"]).toContain("microphone=()");
  expect(headers["permissions-policy"]).toContain("geolocation=()");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https:\/\/tanapol-foundry\.vercel\.app\/?$/);

  const robots = await page.request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("/sitemap.xml");
  const sitemap = await page.request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain("https://tanapol-foundry.vercel.app");

  const jsonLdText = await page.locator('script[type="application/ld+json"]').textContent();
  expect(jsonLdText).not.toBeNull();
  const structuredData: unknown = JSON.parse(jsonLdText ?? "{}");
  expect(structuredData).toMatchObject({ "@context": "https://schema.org" });
  const graph = (structuredData as { "@graph"?: unknown[] })["@graph"] ?? [];
  const serializedGraph = JSON.stringify(graph) ?? "";
  expect(serializedGraph).toContain("ProfessionalService");
  expect(serializedGraph).toContain("OfferCatalog");
  expect((serializedGraph.match(/"@type":"Service"/g) ?? []).length).toBeGreaterThanOrEqual(4);
  expect((serializedGraph.match(/"@type":"Offer"/g) ?? []).length).toBe(8);
  expect(serializedGraph).toContain('"priceCurrency":"THB"');
  expect(serializedGraph).not.toContain("AggregateRating");
  expect(pageErrors).toEqual([]);
  expect(policyViolations).toEqual([]);
});

test("reading mode updates the service catalog and verified case evidence", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "สรุปธุรกิจ 10 วินาที" }).click();
  await expect(page.locator(".service-mode-copy").first()).toContainText("ค้นหาต้นเหตุ");
  await expect(page.locator("#verified-cases")).toContainText("สรุปผลงาน");

  await page.getByRole("button", { name: "ดูหลักฐานเชิงลึกทางวิศวกรรม" }).click();
  await expect(page.locator(".service-mode-copy").first()).toContainText("Root Cause Analysis");
  await expect(page.locator("#verified-cases")).toContainText("Engineering Evidence");
});

test("queue, mobile presets and scanner stay local", async ({ page }) => {
  const externalRequests: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith("http://127.0.0.1:3000")) externalRequests.push(request.url());
  });
  await page.goto("/");
  await expect(page.locator(".queue-row").first()).toContainText("[Q-104]");
  await expect(page.locator(".queue-row").first()).toContainText("คุณ B***");
  await expect(page.locator(".rush-notice")).toContainText("โควตาด่วนเต็มชั่วคราว");

  await page.getByRole("tab", { name: "AI Automation Simulator" }).click();
  await page.getByRole("button", { name: "API ไม่พร้อมใช้งาน" }).click();
  await expect(page.locator(".proof-result")).toContainText("retry-exhausted");

  await page.getByRole("tab", { name: "Zero-Upload Code Scanner" }).click();
  await page.getByRole("button", { name: "Android: blocking call" }).click();
  await expect(page.locator(".proof-result")).toContainText("พบ runBlocking ในโค้ดที่อาจทำให้เธรดค้าง");
  expect(externalRequests).toEqual([]);
});

test("estimator calculates audit credit and submits a synthetic lead", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.locator("#estimate-service").selectOption("bug-rescue");
  await page.getByRole("button", { name: /Full Repo Rescue Sprint/ }).click();
  await page.getByLabel("เคยชำระ Diagnostic Audit มาก่อน").check();
  await page.locator("#estimate-hours").fill("2");
  await expect(page.locator(".estimate-summary")).toContainText("5,900");
  await expect(page.getByLabel(/ขอคิว Rush/)).toBeDisabled();

  await page.getByRole("button", { name: "คัดลอก Scope Brief" }).click();
  await expect(page.locator(".estimator-status").first()).toBeVisible();

  await page.locator("#lead-name").fill("Synthetic E2E User");
  await page.locator("#lead-contact").fill("synthetic-e2e@example.invalid");
  const intakeResponsePromise = page.waitForResponse((candidate) =>
    candidate.url().endsWith("/api/intake") && candidate.request().method() === "POST"
  );
  await page.getByRole("button", { name: "ส่งคำขอประเมิน" }).click();
  const intakeResponse = await intakeResponsePromise;
  expect(intakeResponse.status()).toBe(200);
  await expect(page.getByRole("status").filter({ hasText: "รับข้อมูลแล้ว" })).toBeVisible();
});
