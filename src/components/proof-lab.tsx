"use client";

import { useEffect, useRef, useState } from "react";
import { automationPresets, simulateAutomation, type AutomationScenario } from "@/lib/ai-automation-simulator";
import { scanCode, scannerPresets, type ScanResult } from "@/lib/code-scanner";

type LabTab = "automation" | "scanner";

export function ProofLab() {
  const defaultSource = scannerPresets[0]?.source ?? "";
  const [tab, setTab] = useState<LabTab>("automation");
  const [scenario, setScenario] = useState<AutomationScenario>("normal");
  const [source, setSource] = useState(defaultSource);
  const [scan, setScan] = useState<ScanResult>(() => scanCode(defaultSource));
  const [workerReady, setWorkerReady] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const sourceRef = useRef(defaultSource);
  const requestIdRef = useRef(0);
  const latestRequestRef = useRef(0);

  useEffect(() => {
    let active = true;
    let worker: Worker | null = null;
    try {
      if (typeof Worker !== "undefined") {
        worker = new Worker(new URL("./code-scanner.worker.ts", import.meta.url), { type: "module" });
        worker.onmessage = (event: MessageEvent<{ requestId: number; result: ScanResult }>) => {
          if (active && event.data.requestId === latestRequestRef.current) {
            setScan(event.data.result);
            setWorkerReady(true);
          }
        };
        worker.onerror = () => {
          if (!active) return;
          worker?.terminate();
          worker = null;
          workerRef.current = null;
          setWorkerReady(false);
          setScan(scanCode(sourceRef.current));
        };
        workerRef.current = worker;
      }
    } catch {
      worker?.terminate();
      worker = null;
      workerRef.current = null;
    }
    return () => {
      active = false;
      worker?.terminate();
      workerRef.current = null;
    };
  }, []);

  const requestScan = (nextSource: string) => {
    sourceRef.current = nextSource;
    setSource(nextSource);
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    latestRequestRef.current = requestId;
    const worker = workerRef.current;
    if (worker) {
      try {
        setWorkerReady(true);
        worker.postMessage({ requestId, source: nextSource });
        return;
      } catch {
        worker.terminate();
        workerRef.current = null;
        setWorkerReady(false);
      }
    } else {
      setWorkerReady(false);
    }
    setScan(scanCode(nextSource));
  };

  const automationResult = simulateAutomation(scenario);

  return (
    <section className="section" id="proof-lab">
      <div className="shell">
        <div className="section-heading">
          <div><span className="eyebrow">Interactive proof lab</span><h2>ทดลองด่านควบคุมก่อนใช้งานจริง</h2></div>
          <p>ทดสอบสถานการณ์จำลองและตรวจโค้ดในเบราว์เซอร์ โดยไม่อัปโหลดข้อมูล</p>
        </div>
        <div className="lab-tabs" role="tablist" aria-label="Proof Lab">
          <button type="button" role="tab" aria-selected={tab === "automation"} onClick={() => setTab("automation")}>AI Automation Simulator</button>
          <button type="button" role="tab" aria-selected={tab === "scanner"} onClick={() => setTab("scanner")}>Zero-Upload Code Scanner</button>
        </div>
        {tab === "automation" ? (
          <div className="lab-panel" role="tabpanel">
            <div className="preset-row">{automationPresets.map((preset) => <button type="button" className="preset-button" key={preset.id} aria-pressed={scenario === preset.id} onClick={() => setScenario(preset.id)}>{preset.label}</button>)}</div>
            <div className="proof-result">
              <span className="eyebrow">สถานะ: {automationResult.status}</span>
              <h3>{automationResult.output}</h3>
              <p>Validation: {automationResult.validation} · Attempts: {automationResult.attempts} · Error Capture: {automationResult.errorCaptured ? "ON" : "ไม่จำเป็น"}</p>
              <strong>Credential Exposure: {automationResult.credentialExposure ? "พบ" : "0"}</strong>
            </div>
          </div>
        ) : (
          <div className="lab-panel" role="tabpanel">
            <div className="preset-row">{scannerPresets.map((preset) => <button type="button" className="preset-button" key={preset.id} onClick={() => requestScan(preset.source)}>{preset.label}</button>)}</div>
            <label className="scanner-label" htmlFor="scanner-source">โค้ดตัวอย่างสำหรับสแกน</label>
            <textarea id="scanner-source" className="scanner-input" value={source} onChange={(event) => requestScan(event.target.value)} spellCheck={false} />
            <div className="proof-result">
              <span className="eyebrow">{workerReady ? "Dedicated Worker" : "Local Fallback"} · {scan.scannedCharacters} characters</span>
              <h3>{scan.safe ? "ไม่พบ Critical Finding" : "พบรายการที่ต้องตรวจสอบ"}</h3>
              {scan.findings.length === 0 ? <p>ไม่พบรูปแบบเสี่ยงจากกฎตรวจเบื้องต้น</p> : <ul>{scan.findings.map((finding) => <li key={finding.code}><strong>{finding.severity}</strong> · {finding.message}</li>)}</ul>}
              <p>ประมวลผลในเบราว์เซอร์เท่านั้น · Zero Upload</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
