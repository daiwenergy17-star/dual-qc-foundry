import { afterEach, describe, expect, it, vi } from "vitest";
import { getServerEnv } from "../src/config/env";
import { getPublicEnv } from "../src/config/public-env";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("environment graceful defaults", () => {
  it("returns an empty server configuration when optional values are unset", () => {
    vi.stubEnv("META_PIXEL_ID", "");
    vi.stubEnv("META_CAPI_ACCESS_TOKEN", "");
    vi.stubEnv("N8N_WEBHOOK_URL", "");
    expect(getServerEnv()).toEqual({
      META_PIXEL_ID: undefined,
      META_CAPI_ACCESS_TOKEN: undefined,
      N8N_WEBHOOK_URL: undefined
    });
  });

  it("does not expose an invalid public URL", () => {
    vi.stubEnv("NEXT_PUBLIC_MESSENGER_URL", "");
    vi.stubEnv("NEXT_PUBLIC_LINE_URL", "not-a-url");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(getPublicEnv()).toEqual({});
  });
});
