import { z } from "zod";

const optionalText = z.preprocess(
  (value: unknown) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().optional()
);
const optionalUrl = z.preprocess(
  (value: unknown) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().url().optional()
);

const serverEnvSchema = z.object({
  META_PIXEL_ID: optionalText,
  META_CAPI_ACCESS_TOKEN: optionalText,
  N8N_WEBHOOK_URL: optionalUrl
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("Server environment values cannot be accessed in a browser runtime.");
  }
  const parsed = serverEnvSchema.safeParse({
    META_PIXEL_ID: process.env.META_PIXEL_ID,
    META_CAPI_ACCESS_TOKEN: process.env.META_CAPI_ACCESS_TOKEN,
    N8N_WEBHOOK_URL: process.env.N8N_WEBHOOK_URL
  });
  return parsed.success ? parsed.data : {};
}
