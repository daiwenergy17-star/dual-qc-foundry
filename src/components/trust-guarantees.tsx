import { guarantees } from "@/data/guarantees";

export function TrustGuarantees() {
  return (
    <section className="section" id="standard">
      <div className="shell">
        <div className="section-heading">
          <div><span className="eyebrow">Ownership & handover</span><h2>Clear terms. Verifiable delivery.</h2></div>
          <p>ความเชื่อมั่นเกิดจากขอบเขตงาน ความเป็นเจ้าของ และหลักฐานส่งมอบที่ชัดเจน ไม่ใช่คำรับประกันเกินจริง</p>
        </div>
        <div className="guarantee-grid">
          {guarantees.map((item, index) => (
            <article className="guarantee-card" key={item.id}>
              <span className="guarantee-index">0{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
