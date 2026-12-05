import { $, formatJson } from "../shared/dom.js";
import { getConnections, getOpenConnections, subscribe } from "../shared/state.js";
import { connectClient, sendMessage } from "../shared/websocket.js";
import { clearLog, copyLog } from "../shared/messageLog.js";

function render() {
  const all = getConnections();
  const open = all.filter((item) => item.ws.readyState === WebSocket.OPEN);
  const counts = { total: open.length, display: 0, dr: 0, mobile: 0 };
  open.forEach((item) => { if (Object.hasOwn(counts, item.role)) counts[item.role] += 1; });
  Object.entries(counts).forEach(([key, value]) => { $(`count-${key}`).textContent = String(value); });
  $("localConnectionCount").textContent = `${all.length} local`;
  $("statusDot").style.background = open.length ? "var(--green)" : "#65778d";
  $("statusText").textContent = `${open.length} open test connection(s)`;
  const root = $("localConnections");
  root.className = all.length ? "connection-list" : "connection-list empty-state";
  root.textContent = "";
  if (!all.length) root.textContent = "No connections created yet.";
  all.forEach((item) => {
    const card = document.createElement("div"); card.className = "connection-card";
    const info = document.createElement("div");
    const title = document.createElement("strong"); title.textContent = `${item.connectionNumber ?? "…"} · ${item.role.toUpperCase()}${item.displayId ? ` · ${item.displayId}` : ""}`;
    const sub = document.createElement("small"); sub.textContent = `OID: ${item.oid || "Waiting for server"} · ${item.serverState}`;
    info.append(title, sub);
    const actions = document.createElement("div"); actions.className = "button-row";
    const close = document.createElement("button"); close.className = "button secondary small-button"; close.textContent = "Disconnect"; close.disabled = item.ws.readyState !== WebSocket.OPEN;
    close.addEventListener("click", () => item.ws.close(1000, "Closed from WebSocket Lab V2"));
    actions.append(close); card.append(info, actions); root.append(card);
  });
}

export function initSocketLines() {
  document.querySelectorAll("[data-connect-role]").forEach((button) => button.addEventListener("click", () => connectClient(button.dataset.connectRole)));
  $("refreshConnections").addEventListener("click", () => {
    const source = getOpenConnections()[0];
    if (!source) return $("registryState").textContent = "Connect a client first";
    $("registryState").textContent = "Request sent";
    sendMessage(source, { type: "getConnections" });
  });
  $("copyLog").addEventListener("click", copyLog);
  $("clearLog").addEventListener("click", clearLog);
  window.addEventListener("ws-lab:message", ({ detail }) => {
    if (detail.data.type === "connectionsList") {
      $("connectionsJson").textContent = formatJson(detail.data);
      $("registryState").textContent = `Received ${detail.data.connections?.length ?? 0} connection(s)`;
    }
  });
  subscribe(render);
  render();
}
