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

  it("verifies face and orb masks cover all bright champagne-gold pixels in their target zones", () => {
    const decoded = decodeRgbaPng(readFileSync(pngPath));
    const findBounds = (zone: { left: number; top: number; right: number; bottom: number }) => {
      let left=decoded.width,top=decoded.height,right=-1,bottom=-1,count=0;
      for(let y=zone.top;y<=zone.bottom;y+=1)for(let x=zone.left;x<=zone.right;x+=1){
        const offset=(y*decoded.width+x)*4;
        const r=decoded.pixels[offset]??0,g=decoded.pixels[offset+1]??0,b=decoded.pixels[offset+2]??0,alpha=decoded.pixels[offset+3]??0;
        const hue=hueOf(r,g,b);
        if(alpha>=180&&r>=150&&g>=105&&b>=35&&Math.max(r,g,b)-Math.min(r,g,b)>=35&&hue>=25&&hue<=58){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);count+=1;}
      }
      if(count===0)throw new Error("No target pixels detected");
      return {left,top,right,bottom,count};
    };
    const face=findBounds({left:130,top:70,right:260,bottom:145});
    const orb=findBounds({left:230,top:330,right:305,bottom:405});
    const masks=[{name:"face",bounds:face,mask:{left:34,top:12,right:68,bottom:26}},{name:"orb",bounds:orb,mask:{left:60,top:60,right:83,bottom:74}}] as const;
    for(const item of masks){
      expect(item.bounds.left/decoded.width*100).toBeGreaterThanOrEqual(item.mask.left);
      expect(item.bounds.top/decoded.height*100).toBeGreaterThanOrEqual(item.mask.top);
      expect((item.bounds.right+1)/decoded.width*100).toBeLessThanOrEqual(item.mask.right);
      expect((item.bounds.bottom+1)/decoded.height*100).toBeLessThanOrEqual(item.mask.bottom);
      console.info("MASCOT_MASK_COVERAGE",item.name,JSON.stringify(item.bounds));
    }
  });

});
