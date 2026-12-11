"use client";

import { useReadingMode } from "@/components/hero";
import { services, scopePolicy } from "@/data/services";
import { formatThb } from "@/lib/format-thb";

export function ServiceCatalog({ onEstimate }: Readonly<{ onEstimate?: (serviceId: string) => void }>) {
  const { mode } = useReadingMode();

  return (
    <section className="section" id="services">
      <div className="shell">
        <div className="section-heading">
          <div><span className="eyebrow">What we deliver</span><h2>Engineering built around outcomes.</h2></div>
          <p>เลือกเริ่มจากงานตรวจวิเคราะห์ขนาดเล็ก หรือกำหนดขอบเขตสำหรับระบบ Production ตามความซับซ้อนจริง</p>
        </div>
        <div className="service-grid">
          {services.map((service, index) => (
            <article className="service-card" key={service.id}>
              <span className="service-number">0{index + 1}</span>
              <h3>{service.title}</h3>
              <p className="service-description">{service.description}</p>
              <p className="service-mode-copy" key={mode} aria-live="polite">
                {mode === "summary" ? service.summaryCopy : service.engineeringProof}
              </p>
              <div className="package-list">
                {service.packages.map((item) => (
                  <div className="package" key={item.id}>
                    <div>
                      <h4>{item.name}</h4>
                      <div className="package-meta">SLA: {item.sla}</div>
                      {item.note ? <div className="package-meta">{item.note}</div> : null}
                      {item.auditCreditPercent === 100 ? <div className="credit-note">Audit fee credit: 100% toward the main project phase.</div> : null}
                    </div>
                    <div className="package-price">{formatThb(item.priceFrom)}{item.pricePlus ? "+" : ""}</div>
                  </div>
                ))}
              </div>
              <button type="button" className="button-secondary service-estimate" onClick={() => onEstimate?.(service.id)}>ประเมินงบหมวดนี้</button>
            </article>
          ))}
        </div>
        <div className="scope-strip" aria-label="Scope and revision policy">
          <div className="scope-item"><strong>{scopePolicy.includedRevisionRounds} revision rounds</strong><span>Maximum included rounds within the agreed scope.</span></div>
          <div className="scope-item"><strong>{formatThb(scopePolicy.outOfScopeHourlyRate)} / hour</strong><span>Out-of-scope work proceeds only after approval.</span></div>
          <div className="scope-item"><strong>Emergency rush +{scopePolicy.emergencyRushPercent}%</strong><span>Available only after real capacity is confirmed. Rush is disabled by default.</span></div>
        </div>
      </div>
    </section>
  );
}
