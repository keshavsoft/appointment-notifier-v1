import { $, formatJson } from "../shared/dom.js";
import { getOpenConnections, subscribe } from "../shared/state.js";
import { connectClient, sendMessage } from "../shared/websocket.js";

function selectedDisplay() {
  return getOpenConnections("display").find((item) => String(item.localId) === $("displayClientSelect").value) || null;
}

function render() {
  const select = $("displayClientSelect");
  const previous = select.value;
  const records = getOpenConnections("display");
  select.innerHTML = "";
  if (!records.length) select.add(new Option("No display connection", ""));
  records.forEach((item) => select.add(new Option(`${item.displayId || "Display"} · connection #${item.connectionNumber ?? "…"}`, String(item.localId))));
  if (records.some((item) => String(item.localId) === previous)) select.value = previous;
  else if (records.length) select.value = String(records[0].localId);
  const item = selectedDisplay();
  $("displayDetails").textContent = item ? formatJson({ oid: item.oid, connectionNumber: item.connectionNumber, role: item.role, displayId: item.displayId }) : "Connect a display to see its server-assigned identifiers.";
  $("displayPing").disabled = !item;
}

export function initDisplay() {
  $("connectDisplay").addEventListener("click", () => connectClient("display"));
  $("displayClientSelect").addEventListener("change", render);
  $("displayPing").addEventListener("click", () => sendMessage(selectedDisplay(), { type: "ping" }));
  $("clearDisplayMessages").addEventListener("click", () => {
    const root = $("displayMessages"); root.className = "message-list empty-state"; root.textContent = "Display message log cleared.";
  });
  window.addEventListener("ws-lab:message", ({ detail }) => {
    if (detail.record.role !== "display") return;
    if (detail.record.localId !== Number($("displayClientSelect").value)) return;
    const root = $("displayMessages");
    if (root.classList.contains("empty-state")) { root.classList.remove("empty-state"); root.textContent = ""; }
    const entry = document.createElement("article"); entry.className = "message-entry incoming";
    const head = document.createElement("div"); head.className = "log-head"; head.textContent = `${detail.record.displayId || "DISPLAY"} · ${new Date().toLocaleTimeString()}`;
    const pre = document.createElement("pre"); pre.textContent = formatJson(detail.data);
    entry.append(head, pre); root.prepend(entry);
  });
  subscribe(render);
  render();
}
