import { addLog } from "./messageLog.js";
import { createLocalConnection, setConnectionState, setServerIdentity } from "./state.js";

export function connectClient(role) {
  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  const ws = new WebSocket(`${protocol}//${location.host}/ws-lab-socket?role=${encodeURIComponent(role)}`);
  const record = createLocalConnection(role, ws);
  addLog("system", record, { event: "connecting", url: ws.url });

  ws.addEventListener("open", () => {
    setConnectionState(record, "open");
    addLog("system", record, { event: "open", readyState: ws.readyState });
  });

  ws.addEventListener("message", (event) => {
    let data;
    try { data = JSON.parse(event.data); }
    catch { data = { raw: event.data }; }
    if (data.type === "connected") setServerIdentity(record, data);
    addLog("incoming", record, data);
    window.dispatchEvent(new CustomEvent("ws-lab:message", { detail: { record, data } }));
  });

  ws.addEventListener("close", (event) => {
    setConnectionState(record, "closed");
    addLog("system", record, { event: "close", code: event.code, reason: event.reason });
  });

  ws.addEventListener("error", () => addLog("system", record, { event: "websocket-error", note: "See browser DevTools for transport details." }));
  return record;
}

export function sendMessage(record, message) {
  if (!record || record.ws.readyState !== WebSocket.OPEN) {
    addLog("system", record, { error: "Select an open WebSocket connection first." });
    return false;
  }
  record.ws.send(JSON.stringify(message));
  addLog("outgoing", record, message);
  return true;
}
