import { getPublicEnv } from "@/config/public-env";

export function ContactCTA({ onNavigate }: Readonly<{ onNavigate?: (category: "services" | "estimator", targetId: string) => void }>) {
  const env = getPublicEnv();
  const contactLinks = [
    env.messengerUrl ? { label: "OPEN MESSENGER", href: env.messengerUrl } : null,
    env.lineUrl ? { label: "OPEN LINE", href: env.lineUrl } : null
  ].filter((item): item is { label: string; href: string } => item !== null);

  return (
    <section className="section" id="contact">
      <div className="shell">
        <div className="contact-panel">
          <div>
            <span className="eyebrow">Start with a clear scope</span>
            <h2>Bring the hard problem.</h2>
            <p>เล่าปัญหา เป้าหมาย และข้อจำกัดที่มี เราจะช่วยกำหนดขอบเขตงานและแนวทางตรวจสอบก่อนเริ่มดำเนินการ</p>
            {contactLinks.length === 0 ? <div className="contact-fallback" id="contact-fallback">ช่องทาง Messenger และ LINE ยังไม่ได้ตั้งค่า กรุณาขอช่องทางติดต่อโดยตรงจากผู้ดูแลโครงการ</div> : null}
            {env.siteUrl ? <div className="contact-fallback">Official site: {env.siteUrl}</div> : null}
          </div>
          <div className="button-row">
            <a className="button-primary" href="#scope-estimator" onClick={(event) => { if (onNavigate) { event.preventDefault(); onNavigate("estimator", "scope-estimator"); } }}>BUILD MY SCOPE</a>
            <a className="button-secondary" href="#services" onClick={(event) => { if (onNavigate) { event.preventDefault(); onNavigate("services", "services"); } }}>EXPLORE SERVICES</a>
            {contactLinks.map((item) => (
              <a className="button-secondary" href={item.href} key={item.label} target="_blank" rel="noopener noreferrer">{item.label}</a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
