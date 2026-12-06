export const state = {
  connections: { display: null, doctor: null },
  logs: [],
  selectedLog: null
};

export function emit(name, detail = {}) {
  window.dispatchEvent(new CustomEvent(`ws-lab:${name}`, { detail }));
}

export function addLog(direction, role, data) {
  const entry = {
    id: `${Date.now()}-${state.logs.length}`,
    at: new Date().toLocaleTimeString(),
    direction,
    role: role || "system",
    data
  };
  state.logs.unshift(entry);
  emit("log", entry);
  return entry;
}

export function copyText(value) {
  return navigator.clipboard?.writeText(value);
}
