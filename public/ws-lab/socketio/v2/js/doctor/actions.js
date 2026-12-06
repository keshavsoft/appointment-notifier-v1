import { state, addLog } from "../shared/state.js";
import { connectAndInitialize, disconnect, sendMessage } from "../shared/socketio.js";

let context = {};
const renderLogs = () => context.logEditor?.setValue(state.logs.filter((entry) => entry.role === "doctor").map(({ at, direction, data }) => ({ at, direction, data })));
function readRequest() {
  try {
    const data = JSON.parse(context.requestEditor.getValue());
    if (!data || typeof data !== "object" || Array.isArray(data) || data.type !== "doctor.init") throw new Error('Expected an object with type "doctor.init".');
    if (data.channelId !== undefined && (!Number.isSafeInteger(Number(data.channelId)) || Number(data.channelId) < 1)) throw new Error("channelId must be a positive integer.");
    if (data.oid !== undefined && (typeof data.oid !== "string" || !data.oid.trim())) throw new Error("oid must be a non-empty string when supplied.");
    return { type: "doctor.init", ...(data.oid !== undefined ? { oid: data.oid.trim() } : {}), ...(data.channelId !== undefined ? { channelId: Number(data.channelId) } : {}) };
  } catch (error) { addLog("system", "doctor", { error: error.message }); context.statusElement.textContent = error.message; return null; }
}

export const actions = {
  setContext(next = {}) { context = next; renderLogs(); },
  initDoctor() {
    if (state.connection?.status === "open" && state.connection.identity) {
      context.readyEditor?.setValue(state.connection.identity);
      context.statusElement.textContent = "Doctor is already initialized.";
      return;
    }
    connectAndInitialize("doctor");
    context.statusElement.textContent = "Connecting…";
  },
  disconnectDoctor() { disconnect(); },
  sendDoctorInit() {
    if (!state.connection?.identity) { context.statusElement.textContent = "Initialize Doctor first."; addLog("system", "doctor", { error: "Initialize Doctor first." }); return; }
    const request = readRequest();
    if (request && sendMessage(request)) context.statusElement.textContent = "doctor.init sent. Waiting for server result…";
  },
  handleMessage({ role, data }) {
    if (role !== "doctor") return;
    if (data.type === "doctor.ready") context.readyEditor?.setValue(data);
    else context.resultEditor?.setValue(data);
    context.statusElement.textContent = data.type === "doctor.ready" ? "Doctor initialized. Paste a request and send it." : `Received ${data.type || "server message"}.`;
    renderLogs();
  },
  handleConnection({ role, status }) {
    if (role !== "doctor") return;
    if (status === "open") context.statusElement.textContent = "Connected. Waiting for doctor.ready…";
    else if (status === "closed") context.statusElement.textContent = "Doctor disconnected.";
    else if (status === "error") context.statusElement.textContent = "Socket.IO connection error.";
    else if (status === "connecting") context.statusElement.textContent = "Connecting…";
  }
};
window.addEventListener("ws-lab:log", ({ detail }) => { if (detail.role === "doctor") renderLogs(); });
export default actions;
