import { state, addLog, copyText } from "../shared.js";
import { connectAndInitialize, disconnect, sendMessage } from "../socketio.js";

let context = {};
const displayLogs = () => state.logs.filter((item) => item.role === "display");
const renderLogs = () => context.logEditor?.setValue(displayLogs().map(({ at, direction, data }) => ({ at, direction, data })));

export const actions = {
  setContext(next = {}) { context = next; renderLogs(); },
  initDisplay() {
    const current = state.connections.display;
    if (current?.status === "open" && current.identity) {
      sendMessage("display", { type: "display.init" });
      context.statusElement.textContent = "Refreshing available channels…";
      return;
    }
    connectAndInitialize("display");
    context.statusElement.textContent = "Connecting…";
  },
  disconnectDisplay() { disconnect("display"); },
  copyRequest() {
    const value = context.shareEditor?.getValue();
    if (!value) return;
    copyText(value);
    addLog("system", "display", { event: "request-copied" });
  },
  handleMessage({ role, data }) {
    if (role !== "display") return;
    if (data.type === "display.ready" || data.type === "system.error") context.responseEditor?.setValue(data);
    if (data.type === "display.ready") {
      const request = { type: "doctor.init", oid: data.oid, channelId: data.nextChannelId };
      context.shareEditor?.setValue(request);
    }
    renderLogs();
  },
  handleConnection({ role, status }) {
    if (role !== "display") return;
    context.statusElement.textContent = status === "open" ? "Connected. Waiting for display.ready…"
      : status === "closed" ? "Display disconnected."
      : status === "error" ? "Socket.IO connection error."
      : status === "initialized" ? "Display initialized."
      : "Connecting…";
  }
};
window.addEventListener("ws-lab:log", ({ detail }) => { if (detail.role === "display") renderLogs(); });
export default actions;
