"use client";
import { createContext,useContext,useEffect,useState,type ReactNode } from "react";
import Image from "next/image";
type ReadingMode="summary"|"evidence";
interface ReadingModeContextValue{mode:ReadingMode;setMode:(mode:ReadingMode)=>void;}
const ReadingModeContext=createContext<ReadingModeContextValue|null>(null);
export function ReadingModeProvider({children}:Readonly<{children:ReactNode}>){const[mode,setMode]=useState<ReadingMode>("summary");return <ReadingModeContext.Provider value={{mode,setMode}}>{children}</ReadingModeContext.Provider>;}
export function useReadingMode():ReadingModeContextValue{const context=useContext(ReadingModeContext);if(context===null)throw new Error("useReadingMode must be used within ReadingModeProvider.");return context;}
const greeting="สวัสดีครับ ! เลือกหมวดที่ต้องการตรวจสอบจากลูกแก้ว AI ได้เลยครับ";
const categories=[{id:"services",label:"บริการ & ราคา"},{id:"estimator",label:"ประเมินงบ 30 วิ"},{id:"queue",label:"คิวงานสด"},{id:"cases",label:"แฟ้มงานจริง"},{id:"proof",label:"ทดลองระบบ"}] as const;
export function Hero({hasBooted,onNavigate}:Readonly<{hasBooted:boolean;onNavigate:(category:"services"|"estimator"|"queue"|"cases"|"proof")=>void}>){
 const[typed,setTyped]=useState("");
 useEffect(()=>{let interval=0;const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;const delay=window.setTimeout(()=>{if(reduced){setTyped(greeting);return;}let index=0;interval=window.setInterval(()=>{index+=1;setTyped(greeting.slice(0,index));if(index>=greeting.length)window.clearInterval(interval);},34);},reduced?0:hasBooted?1400:2400);return()=>{window.clearTimeout(delay);if(interval)window.clearInterval(interval);};},[hasBooted]);
 return <section className="hero clean-hero" aria-label="Tanapol Foundry home"><div className="shell hero-grid clean-hero-grid">
  <div className="hero-intro"><span className="eyebrow">Independent Engineering Studio · Thailand</span><h1>Build with<br/><span className="gold-text">certainty.</span></h1><p className="hero-copy">วิศวกรรมซอฟต์แวร์ที่มีหลักฐาน ตรวจสอบได้ทุกขั้นตอน</p></div>
  <div className={`butler-stage ${hasBooted?"is-awake":"is-dormant"}`} aria-label="Foundry AI Butler">
   <div className="butler-image-wrap"><Image className="butler-mascot" src="/foundry-butler-mascot.png" width={380} height={559} alt="Foundry AI Butler" priority/><span className="visor-blank-mask" aria-hidden="true"/><span className="orb-blank-mask" aria-hidden="true"/><span className="eyelid-shutter" aria-hidden="true"/><span className="mascot-orb-glow" aria-hidden="true"/></div>
   <div className="butler-actions" aria-label="เลือกหมวดบริการ">{categories.map((item)=><button key={item.id} type="button" className={`butler-action action-${item.id}`} onClick={()=>onNavigate(item.id)}>{item.label}</button>)}</div>
   <p className="butler-greeting" aria-live="polite">{typed}<span className="greeting-cursor" aria-hidden="true">▍</span></p>
  </div>
 </div></section>;
}
