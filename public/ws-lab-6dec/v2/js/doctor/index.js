import { $, formatJson } from "../shared/dom.js";
import { getLatestServerConnections, getOpenConnections, subscribe } from "../shared/state.js";
import { sendMessage } from "../shared/websocket.js";

function selectedDoctor() {
  return getOpenConnections("dr").find((item) => String(item.localId) === $("doctorClientSelect").value) || null;
}

function selectedDisplay() {
  const oid = $("targetDisplay").value;
  return getLatestServerConnections().find((item) => item.oid === oid && item.role === "display") || null;
}

function renderDoctors() {
  const select = $("doctorClientSelect");
  const previous = select.value;
  const records = getOpenConnections("dr");
  select.innerHTML = "";
  if (!records.length) select.add(new Option("No doctor connection", ""));
  records.forEach((item) => select.add(new Option(`Doctor · connection #${item.connectionNumber ?? "…"}`, String(item.localId))));
  if (records.some((item) => String(item.localId) === previous)) select.value = previous;
  else if (records.length) select.value = String(records[0].localId);
  const doctor = selectedDoctor();
  $("doctorDetails").textContent = doctor ? formatJson({ oid: doctor.oid, connectionNumber: doctor.connectionNumber, role: doctor.role, displayId: doctor.displayId }) : "Connect a doctor to see its server-assigned identifiers.";
  const open = Boolean(doctor);
  $("doctorGetConnections").disabled = !open;
  updateActions();
}

function renderDisplayOptions() {
  const select = $("targetDisplay");
  const previous = select.value;
  const displays = getLatestServerConnections().filter((item) => item.role === "display");
  select.innerHTML = "";
  if (!displays.length) select.add(new Option("No online displays in latest response", ""));
  displays.forEach((item) => select.add(new Option(`${item.displayId} · connection #${item.connectionNumber}`, item.oid)));
  if (displays.some((item) => item.oid === previous)) select.value = previous;
  updateTargetDetails();
}

function updateTargetDetails() {
  const display = selectedDisplay();
  $("targetDisplayDetails").textContent = display ? formatJson({ oid: display.oid, connectionNumber: display.connectionNumber, role: display.role, displayId: display.displayId }) : "No display selected.";
  updateActions();
}

function updateActions() {
  const doctor = selectedDoctor();
  const display = selectedDisplay();
  const ready = Boolean(doctor && display);
  $("updateDisplay").disabled = !ready;
  $("sendCall").disabled = !ready;
  $("sendGlobal").disabled = !doctor;
}

export function initDoctor() {
  $("connectDoctor").addEventListener("click", () => {
    // Use the shared connection factory through the global tab action.
    window.dispatchEvent(new CustomEvent("ws-lab:connect", { detail: { role: "dr" } }));
  });
  $("doctorClientSelect").addEventListener("change", renderDoctors);
  $("targetDisplay").addEventListener("change", updateTargetDetails);
  $("doctorGetConnections").addEventListener("click", () => sendMessage(selectedDoctor(), { type: "getConnections" }));
  $("updateDisplay").addEventListener("click", () => {
    const display = selectedDisplay();
    if (!display) return;
    sendMessage(selectedDoctor(), { type: "updateDisplay", oid: display.oid, displayId: display.displayId });
  });
  $("sendCall").addEventListener("click", () => {
    const display = selectedDisplay();
    if (!display) return;
    sendMessage(selectedDoctor(), { type: "call", displayId: display.displayId, number: $("tokenNumber").value.trim() });
  });
  $("sendGlobal").addEventListener("click", () => sendMessage(selectedDoctor(), { type: "globalAnnouncement", number: $("globalNumber").value.trim() }));
  window.addEventListener("ws-lab:message", ({ detail }) => {
    if (detail.data.type === "connectionsList") {
      $("doctorConnectionsJson").textContent = formatJson(detail.data);
      renderDisplayOptions();
    }
    if (detail.data.type === "displayUpdated") {
      const selected = detail.data.selected;
      $("selectionResult").className = "result-line success";
      $("selectionResult").textContent = `Display selected: ${selected.displayId} · connection #${selected.connectionNumber}`;
    }
  });
  subscribe(renderDoctors);
  renderDoctors();
}
