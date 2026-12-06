export const state = {
  role: null,
  connection: null,
  logs: [],
  selectedLog: null,
  channel: typeof BroadcastChannel === "function" ? new BroadcastChannel("carecall-socketio-lab-socketio-v2") : null
};

export function emit(name, detail = {}) {
  window.dispatchEvent(new CustomEvent(`ws-lab:${name}`, { detail }));
}

export function addLog(direction, role, data) {
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    at: new Date().toLocaleTimeString(),
    timestamp: new Date().toISOString(),
    direction,
    role: role || "system",
    data
  };
  state.logs.push(entry);
  state.channel?.postMessage({ source: "lab-socketio-v2", type: "log", entry });
  emit("log", entry);
  return entry;
}

export function copyText(value) {
  if (!navigator.clipboard?.writeText) return Promise.reject(new Error("Clipboard API is unavailable in this browser context."));
  return navigator.clipboard.writeText(value);
}
