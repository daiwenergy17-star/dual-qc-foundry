import { scanCode, type ScanResult } from "../lib/code-scanner";

interface ScanRequest {
  requestId: number;
  source: string;
}

interface ScanResponse {
  requestId: number;
  result: ScanResult;
}

const workerScope = globalThis as unknown as {
  addEventListener: typeof globalThis.addEventListener;
  postMessage: (message: unknown) => void;
};

workerScope.addEventListener("message", (event: MessageEvent<ScanRequest>) => {
  const response: ScanResponse = {
    requestId: event.data.requestId,
    result: scanCode(event.data.source)
  };
  workerScope.postMessage(response);
});
