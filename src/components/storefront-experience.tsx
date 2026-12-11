"use client";
import { useCallback, useEffect, useState } from "react";
import { ContactCTA } from "@/components/contact-cta";
import { Hero, ReadingModeProvider, useReadingMode } from "@/components/hero";
import { HomeCaseProofCarousel } from "@/components/home-case-proof-carousel";
import { LoadSpeedBadge } from "@/components/load-speed-badge";
import { ProofLab } from "@/components/proof-lab";
import { ReadingModeToggle } from "@/components/reading-mode-toggle";
import { ScopeEstimator } from "@/components/scope-estimator";
import { ServiceCatalog } from "@/components/service-catalog";
import { TrustGuarantees } from "@/components/trust-guarantees";
import { VerifiedCaseHub } from "@/components/verified-case-hub";
import { WorkQueueBoard } from "@/components/work-queue-board";
import { services } from "@/data/services";
import { getCategoryMenuOptions, type StorefrontCategory, type StorefrontView } from "@/lib/storefront-navigation";

type BootPhase = "dormant" | "powering" | "ready";

function StorefrontContent() {
  const [activeView,setActiveView]=useState<StorefrontView>("home");
  const [serviceId,setServiceId]=useState(services[0]?.id ?? "");
  const [packageId,setPackageId]=useState(services[0]?.packages[0]?.id ?? "");
  const [menuOpen,setMenuOpen]=useState(false);
  const [bootPhase,setBootPhase]=useState<BootPhase>("dormant");
  const {mode,setMode}=useReadingMode();
  useEffect(()=>{if(bootPhase!=="dormant")return;const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;const timer=window.setTimeout(()=>setBootPhase(reduced?"ready":"powering"),reduced?0:1000);return()=>window.clearTimeout(timer);},[bootPhase]);
  const finishBoot=useCallback(()=>setBootPhase("ready"),[]);
  useEffect(()=>{
    if(!menuOpen)return;
    const outside=(event:PointerEvent)=>{if(event.target instanceof Element&&!event.target.closest(".back-menu-wrap"))setMenuOpen(false);};
    const escape=(event:KeyboardEvent)=>{if(event.key==="Escape")setMenuOpen(false);};
    document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
    return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
  },[menuOpen]);
  const navigate=useCallback((category:StorefrontCategory)=>{setBootPhase("ready");setActiveView(category);setMenuOpen(false);window.requestAnimationFrame(()=>window.scrollTo({top:0,left:0,behavior:"instant"}));},[]);
  const home=useCallback(()=>{setBootPhase("ready");setActiveView("home");setMenuOpen(false);window.requestAnimationFrame(()=>window.scrollTo({top:0,left:0,behavior:"instant"}));},[]);
  const estimate=(id:string)=>{const item=services.find((service)=>service.id===id);setServiceId(id);setPackageId(item?.packages[0]?.id ?? "");navigate("estimator");};
  const options=activeView==="home"?[]:getCategoryMenuOptions(activeView);
  return <>
    {activeView==="home"?<div className="home-content"><Hero bootPhase={bootPhase} onGreetingComplete={finishBoot} onNavigate={navigate}/><HomeCaseProofCarousel onNavigate={navigate}/></div>:
    <div className="dedicated-view">
      <div className="back-menu-wrap">
        <button type="button" className="back-button" aria-haspopup="menu" aria-expanded={menuOpen} onClick={()=>setMenuOpen((value)=>!value)}>← กลับ / เปลี่ยนหมวด</button>
        {menuOpen?<div className="back-menu" role="menu" aria-label="เปลี่ยนหมวด">{options.map((option)=><button type="button" role="menuitem" key={option.id} onClick={()=>option.id==="home"?home():navigate(option.id)}>{option.label}</button>)}</div>:null}
      </div>
      {activeView==="services"?<><div className="view-reading-toggle shell"><ReadingModeToggle value={mode} onChange={setMode}/></div><ServiceCatalog onEstimate={estimate}/><TrustGuarantees/><ContactCTA onNavigate={navigate}/></>:null}
      {activeView==="estimator"?<><ScopeEstimator serviceId={serviceId} packageId={packageId} onSelectionChange={(service,pack)=>{setServiceId(service);setPackageId(pack);}}/><ContactCTA onNavigate={navigate}/></>:null}
      {activeView==="queue"?<WorkQueueBoard/>:null}
      {activeView==="cases"?<><div className="view-reading-toggle shell"><ReadingModeToggle value={mode} onChange={setMode}/></div><VerifiedCaseHub/></>:null}
      {activeView==="proof"?<ProofLab/>:null}
    </div>}
    <footer className="site-footer"><div className="shell footer-inner"><span>© 2026 TANAPOL FOUNDRY · Human-led. Dual-AI checked. Evidence first.</span><LoadSpeedBadge/></div></footer>
  </>;
}
export function StorefrontExperience(){return <ReadingModeProvider><StorefrontContent/></ReadingModeProvider>;}
