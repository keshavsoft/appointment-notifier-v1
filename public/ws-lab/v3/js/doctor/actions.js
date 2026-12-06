import { state, addLog } from "../shared.js";
import { connectAndInitialize, disconnect, sendMessage } from "../socketio.js";

let context = {};

function readRequest() {
  try {
    const data = JSON.parse(context.requestEditor.getValue());
    if (!data || typeof data !== "object" || Array.isArray(data) || data.type !== "doctor.init") {
      addLog("system", "doctor", { error: 'Request JSON must be an object with type "doctor.init".' });
      return null;
    }
    if (!Number.isSafeInteger(Number(data.channelId)) || Number(data.channelId) < 1) {
      addLog("system", "doctor", { error: "Request JSON must contain a positive numeric channelId." });
      return null;
    }
    if (data.oid !== undefined && (typeof data.oid !== "string" || !data.oid.trim())) {
      addLog("system", "doctor", { error: "If supplied, oid must be a non-empty string." });
      return null;
    }
    return {
      type: "doctor.init",
      ...(data.oid ? { oid: data.oid.trim() } : {}),
      channelId: Number(data.channelId)
    };
  } catch (error) {
    addLog("system", "doctor", { error: "Doctor request must contain valid JSON.", detail: error.message });
    return null;
  }
}

export const actions = {
  setContext(next = {}) { context = next; },

  initDoctor() {
    const current = state.connections.doctor;
    if (current?.status === "open" && current.identity) {
      context.responseEditor?.setValue(current.identity);
      addLog("system", "doctor", { note: "Doctor is already initialized." });
      return;
    }
    connectAndInitialize("doctor");
    context.statusElement.textContent = "Connecting and sending doctor.init…";
  },

  disconnectDoctor() { disconnect("doctor"); },

  sendDoctorInit() {
    const current = state.connections.doctor;
    if (!current?.identity) {
      addLog("system", "doctor", { error: "Initialize the Doctor Socket.IO before sending a channel request." });
      return;
    }
    const request = readRequest();
    if (request) sendMessage("doctor", request);
  },

  handleMessage({ role, data }) {
    if (role !== "doctor") return;
    if (data.type === "doctor.ready" || data.type === "doctor.init.result" || data.type === "system.error") {
      context.responseEditor?.setValue(data);
    }
  },

  handleConnection({ role, status }) {
    if (role !== "doctor") return;
    context.statusElement.textContent = status === "open"
      ? "Socket.IO connected. Waiting for doctor.ready…"
      : status === "closed" ? "Doctor disconnected."
      : status === "error" ? "Socket.IO connection error. Check Socket Lines."
      : status === "initialized" ? "Doctor initialized. Ready to send a channel request."
      : "Connecting…";
  }
};

export default actions;
