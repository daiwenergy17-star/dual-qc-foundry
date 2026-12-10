import { z } from "zod";

const optionalUrl = z.preprocess(
  (value: unknown) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().url().optional()
);
const publicEnvSchema = z.object({
  messengerUrl: optionalUrl,
  lineUrl: optionalUrl,
  siteUrl: optionalUrl
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

export function getPublicEnv(): PublicEnv {
  const parsed = publicEnvSchema.safeParse({
    messengerUrl: process.env.NEXT_PUBLIC_MESSENGER_URL,
    lineUrl: process.env.NEXT_PUBLIC_LINE_URL,
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL
  });
  return parsed.success ? parsed.data : {};
}
