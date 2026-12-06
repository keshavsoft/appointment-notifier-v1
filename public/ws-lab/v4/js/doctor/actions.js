import { state, addLog } from "../shared.js";
import { connectAndInitialize, disconnect, sendMessage } from "../socketio.js";
let context = {};
const doctorLogs = () => state.logs.filter((item) => item.role === "doctor");
const renderLogs = () => context.logEditor?.setValue(doctorLogs().map(({ at, direction, data }) => ({ at, direction, data })));
function readRequest() {
  try {
    const data = JSON.parse(context.requestEditor.getValue());
    if (!data || typeof data !== "object" || Array.isArray(data) || data.type !== "doctor.init") throw new Error('Expected an object with type "doctor.init".');
    if (data.channelId !== undefined && (!Number.isSafeInteger(Number(data.channelId)) || Number(data.channelId) < 1)) throw new Error("channelId must be a positive integer.");
    if (data.oid !== undefined && (typeof data.oid !== "string" || !data.oid.trim())) throw new Error("oid must be a non-empty string when supplied.");
    return { type: "doctor.init", ...(data.oid !== undefined ? { oid: data.oid.trim() } : {}), ...(data.channelId !== undefined ? { channelId: Number(data.channelId) } : {}) };
  } catch (error) { addLog("system", "doctor", { error: error.message }); return null; }
}
export const actions = {
  setContext(next = {}) { context = next; renderLogs(); },
  initDoctor() {
    const current = state.connections.doctor;
    if (current?.status === "open" && current.identity) { context.responseEditor?.setValue(current.identity); addLog("system", "doctor", { note: "Doctor is already initialized." }); return; }
    connectAndInitialize("doctor");
    context.statusElement.textContent = "Connecting…";
  },
  disconnectDoctor() { disconnect("doctor"); },
  sendDoctorInit() {
    if (!state.connections.doctor?.identity) { addLog("system", "doctor", { error: "Initialize Doctor first." }); return; }
    const request = readRequest(); if (request) sendMessage("doctor", request);
  },
  handleMessage({ role, data }) {
    if (role !== "doctor") return;
    context.responseEditor?.setValue(data);
    renderLogs();
  },
  handleConnection({ role, status }) {
    if (role !== "doctor") return;
    context.statusElement.textContent = status === "open" ? "Connected. Waiting for doctor.ready…"
      : status === "closed" ? "Doctor disconnected."
      : status === "error" ? "Socket.IO connection error."
      : status === "initialized" ? "Doctor initialized. Ready to send doctor.init."
      : "Connecting…";
  }
};
window.addEventListener("ws-lab:log", ({ detail }) => { if (detail.role === "doctor") renderLogs(); });
export default actions;
