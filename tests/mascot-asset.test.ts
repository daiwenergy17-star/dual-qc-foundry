import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";

const pngPath = new URL("../public/foundry-butler-mascot.png", import.meta.url);
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function hueOf(r: number, g: number, b: number): number {
  const maximum = Math.max(r, g, b);
  const minimum = Math.min(r, g, b);
  const delta = maximum - minimum;
  if (delta === 0) return 0;
  let hue = 0;
  if (maximum === r) hue = ((g - b) / delta) % 6;
  else if (maximum === g) hue = (b - r) / delta + 2;
  else hue = (r - g) / delta + 4;
  return (hue * 60 + 360) % 360;
}

function hasForbiddenChroma(r: number, g: number, b: number, alpha: number): boolean {
  return alpha > 0 && Math.max(r, g, b) - Math.min(r, g, b) >= 20 && hueOf(r, g, b) >= 165 && hueOf(r, g, b) <= 285;
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function decodeRgbaPng(data: Buffer): { width: number; height: number; transparent: number; forbidden: number; pixels: Buffer } {
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idat: Buffer[] = [];
  while (offset < data.length) {
    const length = data.readUInt32BE(offset);
    const type = data.toString("ascii", offset + 4, offset + 8);
    const body = data.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      bitDepth = body[8] ?? 0;
      colorType = body[9] ?? 0;
    } else if (type === "IDAT") idat.push(body);
    offset += length + 12;
    if (type === "IEND") break;
  }
  if (bitDepth !== 8 || colorType !== 6) throw new Error("Expected 8-bit RGBA PNG");
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * 4;
  const pixels = Buffer.alloc(height * stride);
  let sourceOffset = 0;
  for (let y = 0; y < height; y += 1) {
    const filter = raw[sourceOffset] ?? 0;
    sourceOffset += 1;
    for (let x = 0; x < stride; x += 1) {
      const value = raw[sourceOffset + x] ?? 0;
      const left = x >= 4 ? (pixels[y * stride + x - 4] ?? 0) : 0;
      const up = y > 0 ? (pixels[(y - 1) * stride + x] ?? 0) : 0;
      const upperLeft = y > 0 && x >= 4 ? (pixels[(y - 1) * stride + x - 4] ?? 0) : 0;
      let predictor = 0;
      if (filter === 1) predictor = left;
      else if (filter === 2) predictor = up;
      else if (filter === 3) predictor = Math.floor((left + up) / 2);
      else if (filter === 4) predictor = paeth(left, up, upperLeft);
      else if (filter !== 0) throw new Error(`Unsupported PNG filter ${filter}`);
      pixels[y * stride + x] = (value + predictor) & 255;
    }
    sourceOffset += stride;
  }
  let transparent = 0;
  let forbidden = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i] ?? 0;
    const g = pixels[i + 1] ?? 0;
    const b = pixels[i + 2] ?? 0;
    const alpha = pixels[i + 3] ?? 0;
    if (alpha === 0) transparent += 1;
    if (hasForbiddenChroma(r, g, b, alpha)) forbidden += 1;
  }
  return { width, height, transparent, forbidden, pixels };
}

describe("Foundry AI Butler PNG integrity", () => {
  it("has the exact PNG signature, byte length and RGBA dimensions", () => {
    const png = readFileSync(pngPath);
    expect(png.subarray(0, 8)).toEqual(signature);
    expect(png.byteLength).toBe(209959);
    const decoded = decodeRgbaPng(png);
    expect(decoded.width).toBe(380);
    expect(decoded.height).toBe(559);
  });

  it("decodes all PNG scanline filters and verifies exact transparency count", () => {
    const decoded = decodeRgbaPng(readFileSync(pngPath));
    expect(decoded.transparent).toBe(107998);
  });

  it("contains zero perceptible cool-hue pixels", () => {
    const decoded = decodeRgbaPng(readFileSync(pngPath));
    expect(decoded.forbidden).toBe(0);
  });

  it("detects synthetic cool-blue pixels using the production predicate", () => {
    expect(hasForbiddenChroma(50, 75, 110, 255)).toBe(true);
    expect(hasForbiddenChroma(37, 99, 235, 255)).toBe(true);
    expect(hasForbiddenChroma(230, 198, 135, 255)).toBe(false);
    expect(hasForbiddenChroma(20, 20, 20, 255)).toBe(false);
  });
  it("reports connected bright champagne-gold pixel regions for mask calibration", () => {
    const decoded = decodeRgbaPng(readFileSync(pngPath));
    const { width, height, pixels } = decoded;
    const mask = new Uint8Array(width * height);
    for (let index = 0; index < width * height; index += 1) {
      const offset = index * 4;
      const r = pixels[offset] ?? 0, g = pixels[offset + 1] ?? 0, b = pixels[offset + 2] ?? 0, alpha = pixels[offset + 3] ?? 0;
      const maximum = Math.max(r, g, b), minimum = Math.min(r, g, b), hue = hueOf(r, g, b);
      if (alpha >= 180 && r >= 150 && g >= 105 && b >= 35 && maximum - minimum >= 35 && hue >= 25 && hue <= 58) mask[index] = 1;
    }
    const visited = new Uint8Array(mask.length);
    const regions: Array<{ left: number; top: number; right: number; bottom: number; pixels: number }> = [];
    for (let start = 0; start < mask.length; start += 1) {
      if (mask[start] !== 1 || visited[start] === 1) continue;
      const stack = [start]; visited[start] = 1;
      let left = width, top = height, right = 0, bottom = 0, count = 0;
      while (stack.length > 0) {
        const current = stack.pop();
        if (current === undefined) continue;
        const x = current % width, y = Math.floor(current / width);
        left = Math.min(left, x); top = Math.min(top, y); right = Math.max(right, x); bottom = Math.max(bottom, y); count += 1;
        for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const next = ny * width + nx;
          if (mask[next] === 1 && visited[next] === 0) { visited[next] = 1; stack.push(next); }
        }
      }
      if (count >= 4) regions.push({ left, top, right, bottom, pixels: count });
    }
    regions.sort((a, b) => a.top - b.top || a.left - b.left);
    console.info("MASCOT_GOLD_PIXEL_REGIONS", JSON.stringify(regions));
    expect(regions.length).toBeGreaterThan(0);
  });

});
