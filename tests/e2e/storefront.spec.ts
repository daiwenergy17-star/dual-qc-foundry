import {expect,test} from "@playwright/test";
test("mobile production storefront preserves metadata, headers and JSON-LD",async({page})=>{
 const errors:string[]=[];const policyErrors:string[]=[];
 page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error"&&m.text().includes("Content Security Policy"))policyErrors.push(m.text());});
 const response=await page.goto("/");expect(response?.status()).toBe(200);await expect(page.locator("main").first()).toBeVisible();await expect(page.getByRole("heading",{name:/Build with certainty/})).toBeVisible();await expect(page.locator(".home-carousel-section")).toBeVisible();
 const size=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth}));expect(size.width).toBeLessThanOrEqual(size.viewport);
 const headers=response?.headers()??{};const csp=headers["content-security-policy"]??"";
 for(const rule of ["default-src 'self'","script-src 'self' 'unsafe-inline'","style-src 'self' 'unsafe-inline'","img-src 'self' data: blob: https:","font-src 'self' data:","connect-src 'self'","worker-src 'self' blob:","object-src 'none'","base-uri 'self'","form-action 'self'","frame-ancestors 'none'"])expect(csp).toContain(rule);
 expect(headers["x-content-type-options"]).toBe("nosniff");expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");expect(headers["x-frame-options"]).toBe("DENY");expect(headers["permissions-policy"]).toContain("camera=()");expect(headers["permissions-policy"]).toContain("microphone=()");expect(headers["permissions-policy"]).toContain("geolocation=()");
 await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href",/^https:\/\/tanapol-foundry\.vercel\.app\/?$/);
 const robots=await page.request.get("/robots.txt");expect(robots.status()).toBe(200);expect(await robots.text()).toContain("/sitemap.xml");
 const sitemap=await page.request.get("/sitemap.xml");expect(sitemap.status()).toBe(200);expect(await sitemap.text()).toContain("https://tanapol-foundry.vercel.app");
 const json=await page.locator('script[type="application/ld+json"]').textContent();expect(json).not.toBeNull();const data:unknown=JSON.parse(json??"{}");expect(data).toMatchObject({"@context":"https://schema.org"});const graph=(data as {"@graph"?:unknown[]})["@graph"]??[];const serialized=JSON.stringify(graph)??"";expect(serialized).toContain("ProfessionalService");expect(serialized).toContain("OfferCatalog");expect((serialized.match(/"@type":"Service"/g)??[]).length).toBeGreaterThanOrEqual(4);expect((serialized.match(/"@type":"Offer"/g)??[]).length).toBe(8);expect(serialized).toContain('"priceCurrency":"THB"');expect(serialized).not.toContain("AggregateRating");expect(errors).toEqual([]);expect(policyErrors).toEqual([]);
});
test("dedicated views filter the back menu and reset scroll",async({page})=>{
 await page.setViewportSize({width:375,height:812});await page.goto("/");await expect(page.locator("#category-panel-services")).toHaveCount(0);
 await page.getByRole("button",{name:"บริการ & ราคา"}).click();await expect(page.locator("#services")).toBeVisible();await expect(page.locator("#scope-estimator")).toHaveCount(0);await expect(page.locator(".back-menu-wrap")).toHaveCSS("position","fixed");
 await page.evaluate(()=>window.scrollTo(0,900));await page.locator(".back-button").click();const menu=page.getByRole("menu");await expect(menu.getByRole("menuitem")).toHaveCount(5);await expect(menu).toHaveCSS("display","grid");const firstMenuItem=await menu.getByRole("menuitem").nth(0).boundingBox();const secondMenuItem=await menu.getByRole("menuitem").nth(1).boundingBox();expect(firstMenuItem).not.toBeNull();expect(secondMenuItem).not.toBeNull();expect(secondMenuItem!.y).toBeGreaterThan(firstMenuItem!.y);await expect(menu.getByRole("menuitem").last()).toHaveText("หน้าหลัก");await expect(menu.getByRole("menuitem",{name:"บริการ & ราคา"})).toHaveCount(0);
 await menu.getByRole("menuitem",{name:"คิวงานสด"}).click();await expect(page.locator("#live-queue")).toBeVisible();await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(0);await expect(page.locator("#services")).toHaveCount(0);
 await page.locator(".back-button").click();await page.getByRole("menuitem",{name:"หน้าหลัก"}).click();await expect(page.locator(".home-carousel-section")).toBeVisible();await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBe(0);
});
test("reading mode is limited to services and cases and shortcuts retain service selection",async({page})=>{
 await page.goto("/");await expect(page.locator(".mode-toggle")).toHaveCount(0);await page.getByRole("button",{name:"บริการ & ราคา"}).click();await expect(page.locator(".mode-toggle")).toHaveCount(1);
 await page.getByRole("button",{name:"ดูหลักฐานเชิงลึกทางวิศวกรรม"}).click();await expect(page.locator(".service-mode-copy").first()).toContainText("Root Cause Analysis");
 await page.locator(".service-estimate").first().click();await expect(page.locator("#estimate-service")).toHaveValue("bug-rescue");await expect(page.locator("#scope-estimator")).toBeVisible();await expect(page.locator(".mode-toggle")).toHaveCount(0);
 await page.locator(".back-button").click();await page.getByRole("menuitem",{name:"แฟ้มงานจริง"}).click();await expect(page.locator(".mode-toggle")).toHaveCount(1);await expect(page.locator("#verified-cases")).toContainText("Engineering Evidence");
});
test("queue and both Proof Lab tabs preserve local-only business rules",async({page})=>{
 const external:string[]=[];page.on("request",r=>{if(!r.url().startsWith("http://127.0.0.1:3000"))external.push(r.url());});
 await page.goto("/");await page.locator(".butler-action.action-queue").click();await expect(page.locator(".queue-row").first()).toContainText("[Q-104]");await expect(page.locator(".queue-row").first()).toContainText("คุณ B***");await expect(page.locator(".rush-notice")).toContainText("โควตาด่วนเต็มชั่วคราว");
 await page.locator(".back-button").click();await page.getByRole("menuitem",{name:"ทดลองระบบ"}).click();await expect(page.getByRole("tab",{name:"AI Automation Simulator"})).toBeVisible();await page.getByRole("button",{name:"API ไม่พร้อมใช้งาน"}).click();await expect(page.locator(".proof-result")).toContainText("retry-exhausted");
 await page.getByRole("tab",{name:"Zero-Upload Code Scanner"}).click();await page.getByRole("button",{name:"Android: blocking call"}).click();await expect(page.locator(".proof-result")).toContainText("พบ runBlocking ในโค้ดที่อาจทำให้เธรดค้าง");expect(external).toEqual([]);
});
test("estimator preserves audit credit, Rush lock, copy and intake",async({page,context})=>{
 await context.grantPermissions(["clipboard-read","clipboard-write"]);await page.goto("/");await page.getByRole("button",{name:"ประเมินงบ 30 วิ"}).click();await page.locator("#estimate-service").selectOption("bug-rescue");await page.getByRole("button",{name:/Full Repo Rescue Sprint/}).click();await page.getByLabel("เคยชำระ Diagnostic Audit มาก่อน").check();await page.locator("#estimate-hours").fill("2");await expect(page.locator(".estimate-summary")).toContainText("5,900");await expect(page.getByLabel(/ขอคิว Rush/)).toBeDisabled();
 await page.getByRole("button",{name:"คัดลอก Scope Brief"}).click();await expect(page.locator(".estimator-status").first()).toBeVisible();await page.locator("#lead-name").fill("Synthetic E2E User");await page.locator("#lead-contact").fill("synthetic-e2e@example.invalid");
 const intake=page.waitForResponse(r=>r.url().endsWith("/api/intake")&&r.request().method()==="POST");await page.getByRole("button",{name:"ส่งคำขอประเมิน"}).click();expect((await intake).status()).toBe(200);await expect(page.getByRole("status").filter({hasText:"รับข้อมูลแล้ว"})).toBeVisible();
});
test("cold boot, responsive lobby, carousel and reduced motion",async({page})=>{
 await page.setViewportSize({width:1280,height:800});await page.goto("/");await expect(page.locator(".butler-stage")).toHaveClass(/is-dormant/);await expect(page.locator(".butler-action")).toHaveCount(5);await expect(page.locator(".butler-greeting")).toHaveText("▍");await expect(page.locator(".butler-greeting")).toHaveCSS("opacity","0");await expect.poll(()=>page.locator(".butler-stage").getAttribute("class"),{timeout:10000}).toContain("is-awake");await expect(page.locator(".butler-greeting")).toContainText("สวัสดีครับ");
 const carouselTrack=page.locator(".home-carousel-track");await expect(carouselTrack).toHaveCSS("display","flex");const carouselSnapType=await carouselTrack.evaluate(el=>getComputedStyle(el).scrollSnapType);expect(carouselSnapType).toContain("x");
 const mascot=page.locator(".butler-mascot");await expect.poll(()=>mascot.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth===380)).toBe(true);await expect(page.locator(".home-carousel-card")).toHaveCount(4);
 await page.setViewportSize({width:375,height:812});const dimensions=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:window.innerWidth}));expect(dimensions.width).toBeLessThanOrEqual(dimensions.viewport);
 await page.emulateMedia({reducedMotion:"reduce"});await page.reload();await expect(page.locator(".butler-action").first()).toBeVisible();await expect(page.locator(".butler-greeting")).toContainText("สวัสดีครับ");await expect.poll(()=>page.locator(".butler-mascot").evaluate((img:HTMLImageElement)=>getComputedStyle(img).animationName)).toBe("none");
});
test("375px mascot ratio and five category buttons stay within viewport",async({page})=>{
 await page.setViewportSize({width:375,height:812});await page.goto("/");await expect(page.locator(".butler-stage")).toHaveClass(/is-awake/,{timeout:10000});
 const g=await page.evaluate(()=>{const r=document.querySelector(".butler-image-wrap")?.getBoundingClientRect();const buttons=[...document.querySelectorAll<HTMLElement>(".butler-action")].map(el=>{const b=el.getBoundingClientRect();return{left:b.left,right:b.right,top:b.top,bottom:b.bottom};});return{ratio:r?Math.abs(r.height/r.width-559/380):Infinity,buttons,scrollWidth:document.documentElement.scrollWidth,innerWidth};});
 expect(g.ratio).toBeLessThan(.003);expect(g.buttons).toHaveLength(5);for(const b of g.buttons){expect(b.left).toBeGreaterThanOrEqual(0);expect(b.right).toBeLessThanOrEqual(375);expect(b.top).toBeGreaterThanOrEqual(0);expect(b.bottom).toBeLessThanOrEqual(812);}expect(g.scrollWidth).toBeLessThanOrEqual(g.innerWidth);
});
test("returning home keeps complete greeting and five actions immediately ready",async({page})=>{
 await page.setViewportSize({width:1280,height:800});await page.goto("/");const greeting="สวัสดีครับ ! เลือกหมวดที่ต้องการตรวจสอบจากลูกแก้ว AI ได้เลยครับ";
 await expect(page.locator(".butler-stage")).toHaveClass(/is-awake/,{timeout:10000});await expect(page.locator(".butler-greeting")).toHaveText(greeting);
 await page.getByRole("button",{name:"บริการ & ราคา"}).click();await expect(page.locator(".back-button")).toBeVisible();await page.locator(".back-button").click();await page.getByRole("menuitem",{name:"หน้าหลัก"}).click();
 const state=await page.locator(".butler-stage").evaluate(el=>({cls:el.className,text:el.querySelector(".butler-greeting")?.textContent??"",buttons:[...el.querySelectorAll<HTMLElement>(".butler-action")].map(b=>({opacity:getComputedStyle(b).opacity,pointer:getComputedStyle(b).pointerEvents,delay:getComputedStyle(b).transitionDelay}))}));
 expect(state.cls).toContain("is-awake");expect(state.text).toBe(greeting);expect(state.buttons).toHaveLength(5);expect(state.buttons.every(x=>x.opacity==="1"&&x.pointer==="auto"&&x.delay==="0s")).toBe(true);
});

