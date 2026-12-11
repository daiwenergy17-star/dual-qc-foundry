"use client";
import { useRef } from "react";
import { caseFiles } from "@/data/case-files";
import type { StorefrontCategory } from "@/lib/storefront-navigation";
const cards=[{id:"cases",title:"แฟ้มงานจริง",detail:"หลักฐานจาก 4 รูปแบบงาน",target:"cases"},{id:"proof",title:"ทดลองระบบ",detail:"ทดสอบระบบจำลองในเครื่อง",target:"proof"},{id:"queue",title:"คิวงานสด",detail:"ดูสถานะคิวและกฎ Rush",target:"queue"},{id:"estimator",title:"ประเมินงบ",detail:"คำนวณราคาและส่ง Scope",target:"estimator"}] as const;
export function HomeCaseProofCarousel({onNavigate}:Readonly<{onNavigate:(category:StorefrontCategory)=>void}>){
 const track=useRef<HTMLDivElement>(null);
 return <section className="home-carousel-section" aria-label="Case and Proof"><div className="shell"><div className="carousel-heading"><div><span className="eyebrow">Evidence library</span><h2>Case & Proof</h2></div><div className="carousel-controls"><button type="button" aria-label="รายการก่อนหน้า" onClick={()=>track.current?.scrollBy({left:-320,behavior:"smooth"})}>←</button><button type="button" aria-label="รายการถัดไป" onClick={()=>track.current?.scrollBy({left:320,behavior:"smooth"})}>→</button></div></div><div className="home-carousel-track" ref={track} tabIndex={0}>{cards.map((card)=><button type="button" className="home-carousel-card" key={card.id} onClick={()=>onNavigate(card.target)}><span className="carousel-card-index">{card.id.toUpperCase()}</span><strong>{card.title}</strong><span>{card.detail}</span><small>{card.id==="cases"?`${caseFiles.length} verified case files`:"เปิดดูรายละเอียด →"}</small></button>)}</div></div></section>;
}
