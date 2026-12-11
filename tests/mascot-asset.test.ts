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

  it("separates eye and mouth pixels and checks face and eyelid masks",()=>{
    const d=decodeRgbaPng(readFileSync(pngPath));
    const scan=(zone:{left:number;top:number;right:number;bottom:number})=>{let left=d.width,top=d.height,right=-1,bottom=-1,count=0;for(let y=zone.top;y<=zone.bottom;y++)for(let x=zone.left;x<=zone.right;x++){const i=(y*d.width+x)*4,r=d.pixels[i]??0,g=d.pixels[i+1]??0,b=d.pixels[i+2]??0,a=d.pixels[i+3]??0,h=hueOf(r,g,b);if(a>=180&&r>=150&&g>=105&&b>=35&&Math.max(r,g,b)-Math.min(r,g,b)>=35&&h>=25&&h<=58){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);count++;}}if(!count)throw Error("No face gold pixels detected");return{left,top,right,bottom,count};};
    const eyes=scan({left:130,top:70,right:260,bottom:104}),mouth=scan({left:130,top:105,right:260,bottom:145}),css=readFileSync(new URL("../src/app/globals.css",import.meta.url),"utf8");
    const get=(selector:string)=>css.match(new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\s*\\{([^}]*)\\}"))?.[1]??"";
    const pct=(rule:string,key:string)=>Number(rule.match(new RegExp("(?:^|;)\\s*"+key+"\\s*:\\s*([0-9.]+)%"))?.[1]??NaN),face=get(".visor-blank-mask"),lid=get(".eyelid-shutter");
    const covers=(p:{left:number;top:number;right:number;bottom:number},r:string)=>{expect(p.left/d.width*100).toBeGreaterThanOrEqual(pct(r,"left"));expect((p.right+1)/d.width*100).toBeLessThanOrEqual(pct(r,"left")+pct(r,"width"));expect(p.top/d.height*100).toBeGreaterThanOrEqual(pct(r,"top"));expect((p.bottom+1)/d.height*100).toBeLessThanOrEqual(pct(r,"top")+pct(r,"height"));};
    covers(eyes,face);covers(mouth,face);covers(eyes,lid);expect(pct(lid,"top")+pct(lid,"height")).toBeLessThanOrEqual(pct(face,"top")+pct(face,"height"));expect(face).toContain("background:#080706");expect(lid).toContain("background:#080706");
    console.info("FACE_MASK_COVERAGE",JSON.stringify({eyes,mouth}));
  });
  it("masks all bright left-palm AI orb pixels with an ellipse",()=>{
    const d=decodeRgbaPng(readFileSync(pngPath)),css=readFileSync(new URL("../src/app/globals.css",import.meta.url),"utf8"),rule=css.match(/\.orb-blank-mask\s*\{([^}]*)\}/)?.[1]??"";
    const isOrb=(x:number,y:number)=>{const i=(y*d.width+x)*4,r=d.pixels[i]??0,g=d.pixels[i+1]??0,b=d.pixels[i+2]??0,a=d.pixels[i+3]??0,h=hueOf(r,g,b);return a>=180&&r>=150&&g>=105&&b>=35&&Math.max(r,g,b)-Math.min(r,g,b)>=35&&h>=25&&h<=58;};
    let count=0,left=d.width,top=d.height,right=-1,bottom=-1;for(let y=180;y<=230;y++)for(let x=35;x<=85;x++)if(isOrb(x,y)){count++;left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}expect(count).toBeGreaterThan(0);
    const p=(key:string)=>Number(rule.match(new RegExp("(?:^|;)\\s*"+key+"\\s*:\\s*([0-9.]+)%"))?.[1]??NaN),cx=(p("left")+p("width")/2)/100,cy=(p("top")+p("height")/2)/100,rx=p("width")/200,ry=p("height")/200;
    for(let y=180;y<=230;y++)for(let x=35;x<=85;x++)if(isOrb(x,y)){const nx=(x+.5)/d.width,ny=(y+.5)/d.height;expect(((nx-cx)/rx)**2+((ny-cy)/ry)**2).toBeLessThanOrEqual(1);}
    expect(p("left")).toBe(6);expect(p("top")).toBe(30.5);expect(p("width")).toBe(20);expect(p("height")).toBe(13);expect(rule).toContain("background:#000000");console.info("LEFT_PALM_ORB_COVERAGE",JSON.stringify({count,left,top,right,bottom,cx,cy,rx,ry}));
  });
});
