"use client";

import { useMemo, useState } from "react";
import { getPublicEnv } from "@/config/public-env";
import { scopePolicy, services } from "@/data/services";
import { isRushSlotAvailable } from "@/data/work-queue";
import { formatThb } from "@/lib/format-thb";
import { calculateScopeEstimate } from "@/lib/scope-estimator";

export function ScopeEstimator({ serviceId: controlledServiceId, packageId: controlledPackageId, onSelectionChange }: Readonly<{ serviceId?: string; packageId?: string; onSelectionChange?: (serviceId: string, packageId: string) => void }>) {
  const firstService = services[0];
  const firstPackage = firstService?.packages[0];
  const [fallbackServiceId, setFallbackServiceId] = useState(firstService?.id ?? "");
  const [fallbackPackageId, setFallbackPackageId] = useState(firstPackage?.id ?? "");
  const serviceId = controlledServiceId ?? fallbackServiceId;
  const packageId = controlledPackageId ?? fallbackPackageId;
  const [priorAudit, setPriorAudit] = useState(false);
  const [extraHours, setExtraHours] = useState("0");
  const [rush, setRush] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [contact, setContact] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const [fallbackText, setFallbackText] = useState("");
  const [submitStatus, setSubmitStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selectedService = services.find((item) => item.id === serviceId) ?? firstService;
  const selectedPackage = selectedService?.packages.find((item) => item.id === packageId) ?? selectedService?.packages[0];
  const estimate = useMemo(() => {
    if (!selectedService || !selectedPackage) return null;
    return calculateScopeEstimate({
      serviceId: selectedService.id,
      packageId: selectedPackage.id,
      priorAudit,
      extraHours: Number(extraHours),
      rush,
      rushSlotAvailable: isRushSlotAvailable
    });
  }, [selectedService, selectedPackage, priorAudit, extraHours, rush]);

  const selectService = (nextServiceId: string) => {
    const nextService = services.find((item) => item.id === nextServiceId);
    const nextPackage = nextService?.packages[0];
    const nextPackageId = nextPackage?.id ?? "";
    setFallbackServiceId(nextServiceId);
    setFallbackPackageId(nextPackageId);
    onSelectionChange?.(nextServiceId, nextPackageId);
    setCopyStatus("");
    setFallbackText("");
  };

  const copyScope = async () => {
    if (!estimate) return;
    setFallbackText("");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(estimate.scopeBrief);
      setCopyStatus("คัดลอก Scope Brief แล้ว");
    } catch {
      setFallbackText(estimate.scopeBrief);
      setCopyStatus("WebView ไม่อนุญาต Clipboard: แตะในกล่องข้อความแล้วเลือกคัดลอกด้วยตนเอง");
    }
  };

  const submitLead = async () => {
    if (!estimate || submitting) return;
    setSubmitting(true);
    setSubmitStatus("");
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: customerName,
          contact,
          serviceId: estimate.service.id,
          packageId: estimate.selectedPackage.id,
          extraHours: estimate.extraHours,
          rush: estimate.rushApplied,
          scopeBrief: estimate.scopeBrief,
          honeypot
        })
      });
      const result = (await response.json()) as { message?: string; rushAccepted?: boolean };
      if (response.status === 429) {
        setSubmitStatus("มีคำขอมากเกินไป กรุณารอสักครู่แล้วลองใหม่");
      } else if (response.status === 409) {
        setRush(false);
        setSubmitStatus("สล็อต Rush ถูกใช้ไปแล้ว ระบบปรับเป็นคิวปกติ กรุณาส่งคำขออีกครั้ง");
      } else if (!response.ok) {
        setSubmitStatus(result.message ?? "ส่งคำขอไม่สำเร็จ กรุณาลองใหม่");
      } else {
        setSubmitStatus(result.message ?? "รับข้อมูลแล้ว ทีมงานจะติดต่อกลับตามช่องทางที่ให้ไว้");
      }
    } catch {
      setSubmitStatus("เชื่อมต่อไม่สำเร็จ กรุณาลองใหม่ภายหลัง");
    } finally {
      setSubmitting(false);
    }
  };

  const publicEnv = getPublicEnv();
  const contactLinks = [
    publicEnv.messengerUrl ? { label: "Messenger", href: publicEnv.messengerUrl } : null,
    publicEnv.lineUrl ? { label: "LINE", href: publicEnv.lineUrl } : null
  ].filter((item): item is { label: string; href: string } => item !== null);

  return (
    <section className="section" id="scope-estimator">
      <div className="shell">
        <div className="section-heading">
          <div><span className="eyebrow">Scope & conversion</span><h2>Estimate before you commit.</h2></div>
          <p>เลือกบริการและแพ็กเกจเพื่อประเมินราคา SLA และขอบเขตงานจากข้อมูลกลางของโครงการ</p>
        </div>
        <div className="estimator-panel">
          <div className="estimator-fields">
            <label className="estimator-label" htmlFor="estimate-service">บริการ</label>
            <select id="estimate-service" className="estimator-control" value={selectedService?.id ?? ""} onChange={(event) => selectService(event.target.value)}>
              {services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}
            </select>
            <span className="estimator-label">แพ็กเกจ</span>
            <div className="package-choices">
              {selectedService?.packages.map((item) => (
                <button type="button" className="package-choice" aria-pressed={selectedPackage?.id === item.id} key={item.id} onClick={() => { setFallbackPackageId(item.id); onSelectionChange?.(serviceId, item.id); setCopyStatus(""); setFallbackText(""); }}>
                  <strong>{item.name}</strong><span>{formatThb(item.priceFrom)}{item.pricePlus ? "+" : ""}</span><small>SLA: {item.sla}</small>
                </button>
              ))}
            </div>
            <label className="estimator-check"><input type="checkbox" checked={priorAudit} onChange={(event) => setPriorAudit(event.target.checked)} /> เคยชำระ Diagnostic Audit มาก่อน</label>
            <label className="estimator-label" htmlFor="estimate-hours">ชั่วโมงงานนอก Scope เพิ่มเติม</label>
            <input id="estimate-hours" className="estimator-control" type="number" min="0" max="1000" step="1" value={extraHours} onChange={(event) => setExtraHours(event.target.value)} />
            <label className="estimator-check"><input type="checkbox" checked={rush} disabled={!isRushSlotAvailable} onChange={(event) => setRush(event.target.checked)} /> ขอคิว Rush (+{scopePolicy.emergencyRushPercent}%)</label>
            {!isRushSlotAvailable ? <p className="estimator-capacity" role="status">ขณะนี้สล็อตงานด่วนเต็ม รับคำขอเป็นคิวปกติเท่านั้น</p> : null}
          </div>
          <aside className="estimate-summary" aria-live="polite">
            <span className="eyebrow">Estimated investment</span>
            <strong className="estimate-total">{estimate ? formatThb(estimate.total) : "—"}</strong>
            <div className="estimate-line"><span>ราคาแพ็กเกจ</span><span>{estimate ? formatThb(estimate.packagePrice) : "—"}</span></div>
            <div className="estimate-line"><span>Audit credit</span><span>− {estimate ? formatThb(estimate.auditCredit) : "—"}</span></div>
            <div className="estimate-line"><span>งานนอก Scope</span><span>{estimate ? formatThb(estimate.extraCost) : "—"}</span></div>
            <div className="estimate-line"><span>Rush</span><span>{estimate?.rushApplied ? `+${estimate.rushPercent}%` : "ไม่คิดเพิ่ม"}</span></div>
            <div className="estimate-line"><span>SLA</span><span>{estimate?.sla ?? "—"}</span></div>
            <div className="estimate-line"><span>Revision ที่รวม</span><span>{scopePolicy.includedRevisionRounds} รอบ</span></div>
            <button type="button" className="button-primary estimator-copy" onClick={copyScope} disabled={!estimate}>คัดลอก Scope Brief</button>
            {copyStatus ? <p className="estimator-status" role="status">{copyStatus}</p> : null}
            {fallbackText ? <textarea className="scope-fallback" aria-label="Scope Brief สำหรับคัดลอกด้วยตนเอง" readOnly value={fallbackText} onFocus={(event) => event.currentTarget.select()} /> : null}
          </aside>
        </div>
        <div className="intake-panel">
          <div><span className="eyebrow">Lead intake</span><h3>ส่ง Scope เพื่อเริ่มต้นพูดคุย</h3><p>ข้อมูลจะถูกตรวจสอบก่อนส่งต่อ และช่องทางภายนอกจะทำงานเมื่อมีการตั้งค่าเท่านั้น</p></div>
          <div className="intake-fields">
            <label className="estimator-label" htmlFor="lead-name">ชื่อที่ใช้ติดต่อ</label>
            <input id="lead-name" className="estimator-control" autoComplete="name" maxLength={100} value={customerName} onChange={(event) => setCustomerName(event.target.value)} />
            <label className="estimator-label" htmlFor="lead-contact">อีเมลหรือเบอร์โทร</label>
            <input id="lead-contact" className="estimator-control" autoComplete="email" maxLength={200} value={contact} onChange={(event) => setContact(event.target.value)} />
            <input
              type="text"
              name="website"
              value={honeypot}
              onChange={(event) => setHoneypot(event.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0 }}
            />
            <button type="button" className="button-primary" disabled={submitting || !customerName.trim() || !contact.trim()} onClick={submitLead}>{submitting ? "กำลังส่ง..." : "ส่งคำขอประเมิน"}</button>
            {submitStatus ? <p className="estimator-status" role="status">{submitStatus}</p> : null}
            <div className="intake-links">
              {contactLinks.map((item) => <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer">{item.label}</a>)}
              {contactLinks.length === 0 ? <p className="estimator-status">ยังไม่ได้เปิดลิงก์ด่วนอัตโนมัติ คุณสามารถคัดลอก Scope Brief ด้านบนแล้วส่งเข้าแชตเพจได้ทันที</p> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
