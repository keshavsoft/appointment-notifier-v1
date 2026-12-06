import { state, addLog, copyText } from "../shared.js";
import { connectAndInitialize, disconnect, sendMessage } from "../socketio.js";

let context = {};

function renderChannelConfigurations(data) {
  const identity = state.connections.display?.identity;
  const nextChannelId = data.nextChannelId;
  const newRequest = identity?.oid && Number.isInteger(nextChannelId)
    ? { type: "doctor.init", oid: identity.oid, channelId: nextChannelId }
    : null;

  context.newChannelJson.textContent = newRequest
    ? JSON.stringify(newRequest, null, 2)
    : "Initialize Display to prepare this JSON.";
  context.nextChannelBadge.textContent = Number.isInteger(nextChannelId) ? `Next: ${nextChannelId}` : "Waiting for Display";

  context.availableChannelList.replaceChildren();
  const channels = Array.isArray(data.availableChannels) ? data.availableChannels : [];
  if (!channels.length) {
    const empty = document.createElement("div");
    empty.className = "text-secondary small";
    empty.textContent = "No available channels reported.";
    context.availableChannelList.append(empty);
    return;
  }

  for (const item of channels) {
    const request = { type: "doctor.init", channelId: item.channelId };
    const row = document.createElement("div");
    row.className = "border rounded-3 p-2 d-flex flex-wrap align-items-start gap-2";
    const code = document.createElement("pre");
    code.className = "json-copy-block flex-grow-1 mb-0";
    code.textContent = JSON.stringify(request, null, 2);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-outline-primary btn-sm channel-json-copy";
    button.dataset.channelId = String(item.channelId);
    button.textContent = "Copy JSON";
    row.append(code, button);
    context.availableChannelList.append(row);
  }
}

export const actions = {
  setContext(next = {}) { context = next; },

  initDisplay() {
    const current = state.connections.display;
    if (current?.status === "open" && current.identity) {
      sendMessage("display", { type: "display.init" });
      context.statusElement.textContent = "Refreshing available channels…";
      return;
    }
    connectAndInitialize("display");
    context.statusElement.textContent = "Connecting and sending display.init…";
  },

  disconnectDisplay() { disconnect("display"); },

  copyNewChannel() {
    const identity = state.connections.display?.identity;
    if (!identity?.oid || !Number.isInteger(identity.nextChannelId)) {
      addLog("system", "display", { error: "Initialize Display before copying a new-channel request." });
      return;
    }
    copyText(JSON.stringify({ type: "doctor.init", oid: identity.oid, channelId: identity.nextChannelId }, null, 2));
  },

  copyExistingChannel(event, matchElement) {
    const button = matchElement || event.target.closest(".channel-json-copy");
    const channelId = Number(button?.dataset.channelId);
    if (!Number.isSafeInteger(channelId) || channelId < 1) return;
    copyText(JSON.stringify({ type: "doctor.init", channelId }, null, 2));
  },

  handleMessage({ role, data }) {
    if (role !== "display") return;
    if (data.type === "display.ready" || data.type === "system.error") {
      context.responseEditor?.setValue(data);
      if (data.type === "display.ready") renderChannelConfigurations(data);
    }
  },

  handleConnection({ role, status }) {
    if (role !== "display") return;
    context.statusElement.textContent = status === "open"
      ? "Socket.IO connected. Waiting for display.ready…"
      : status === "closed" ? "Display disconnected."
      : status === "error" ? "Socket.IO connection error. Check Socket Lines."
      : status === "initialized" ? "Display initialized."
      : "Connecting…";
  }
};

export default actions;
