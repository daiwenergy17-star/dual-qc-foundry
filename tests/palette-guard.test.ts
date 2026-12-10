import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const forbiddenTokenPattern = /\b(?:blue|cyan|sky|indigo|teal)\b|(?:text|bg|border|ring|from|to|via)-(?:blue|cyan|sky|indigo|teal)-\d{2,3}/gi;

function hueFromHex(hex: string): number | undefined {
  const normalized = hex.replace("#", "");
  const expanded = normalized.length === 3
    ? normalized.split("").map((character) => character + character).join("")
    : normalized;
  if (!/^[0-9a-f]{6}$/i.test(expanded)) return undefined;
  const red = Number.parseInt(expanded.slice(0, 2), 16) / 255;
  const green = Number.parseInt(expanded.slice(2, 4), 16) / 255;
  const blueChannel = Number.parseInt(expanded.slice(4, 6), 16) / 255;
  const maximum = Math.max(red, green, blueChannel);
  const minimum = Math.min(red, green, blueChannel);
  const delta = maximum - minimum;
  if (delta === 0) return undefined;
  let hue = 0;
  if (maximum === red) hue = ((green - blueChannel) / delta) % 6;
  else if (maximum === green) hue = (blueChannel - red) / delta + 2;
  else hue = (red - green) / delta + 4;
  const degrees = hue * 60;
  return degrees < 0 ? degrees + 360 : degrees;
}

export function findPaletteViolations(source: string): string[] {
  const violations: string[] = [];
  for (const match of source.matchAll(forbiddenTokenPattern)) violations.push(match[0]);
  for (const match of source.matchAll(/#[0-9a-f]{3,6}\b/gi)) {
    const hue = hueFromHex(match[0]);
    if (hue !== undefined && hue >= 165 && hue <= 285) violations.push(match[0]);
  }
  return violations;
}

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const absolutePath = join(directory, entry);
    if (statSync(absolutePath).isDirectory()) return sourceFiles(absolutePath);
    return /\.(?:ts|tsx|css)$/.test(entry) ? [absolutePath] : [];
  });
}

describe("production palette guard", () => {
  it("contains no forbidden palette tokens or blue-family hues in src", () => {
    const root = join(process.cwd(), "src");
    const violations = sourceFiles(root).flatMap((file) =>
      findPaletteViolations(readFileSync(file, "utf8")).map(
        (violation) => `${relative(process.cwd(), file)}: ${violation}`
      )
    );
    expect(violations).toEqual([]);
  });

  it("detects a synthetic forbidden palette fixture", () => {
    const mockSource = 'className="text-blue-500" color="#2563EB"';
    expect(findPaletteViolations(mockSource).length).toBeGreaterThan(0);
  });
});
