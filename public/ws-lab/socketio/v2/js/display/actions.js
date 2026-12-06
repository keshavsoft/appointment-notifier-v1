import { state, addLog, copyText } from "../shared/state.js";
import { connectAndInitialize, disconnect, sendMessage } from "../shared/socketio.js";

let context = {};
const renderLogs = () => context.logEditor?.setValue(state.logs.filter((entry) => entry.role === "display").map(({ at, direction, data }) => ({ at, direction, data })));

export const actions = {
  setContext(next = {}) { context = next; renderLogs(); },
  initDisplay() {
    if (state.connection?.status === "open" && state.connection.identity) {
      sendMessage({ type: "display.init" });
      context.statusElement.textContent = "Refreshing available channels…";
      return;
    }
    connectAndInitialize("display");
    context.statusElement.textContent = "Connecting…";
  },
  disconnectDisplay() { disconnect(); },
  async copyRequest() {
    try {
      await copyText(context.shareEditor.getValue());
      context.statusElement.textContent = "Doctor request copied to clipboard.";
      addLog("system", "display", { event: "doctor-request-copied" });
    } catch (error) { context.statusElement.textContent = error.message; }
  },
  handleMessage({ role, data }) {
    if (role !== "display") return;
    context.responseEditor?.setValue(data);
    if (data.type === "display.ready") {
      context.shareEditor?.setValue({ type: "doctor.init", oid: data.oid, channelId: data.nextChannelId });
      context.statusElement.textContent = "Display initialized. Doctor request is ready to copy.";
    }
    renderLogs();
  },
  handleConnection({ role, status }) {
    if (role !== "display") return;
    if (status === "open") context.statusElement.textContent = "Connected. Waiting for display.ready…";
    else if (status === "closed") context.statusElement.textContent = "Display disconnected.";
    else if (status === "error") context.statusElement.textContent = "Socket.IO connection error.";
    else if (status === "connecting") context.statusElement.textContent = "Connecting…";
  }
};
window.addEventListener("ws-lab:log", ({ detail }) => { if (detail.role === "display") renderLogs(); });
export default actions;
