import { state, copyText } from "../shared/state.js";

let context = {};
function renderLog() {
  const list = document.getElementById("socketLogList");
  if (!list) return;
  list.replaceChildren();
  if (!state.logs.length) {
    const empty = document.createElement("div");
    empty.className = "text-secondary small py-4 text-center";
    empty.textContent = "Open Display or Doctor and initialize a connection.";
    list.append(empty);
    context.editor?.setValue({ note: "Waiting for Socket.IO communication from the other Lab windows." });
    return;
  }
  for (const entry of [...state.logs].reverse()) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `socket-log-entry ${entry.direction}`;
    button.dataset.logId = entry.id;
    const meta = document.createElement("span");
    meta.className = "log-meta";
    meta.textContent = `${entry.direction.toUpperCase()} · ${entry.role.toUpperCase()} · ${entry.at}`;
    const preview = document.createElement("code");
    preview.textContent = JSON.stringify(entry.data);
    button.append(meta, preview);
    list.append(button);
  }
}

export const actions = {
  setContext(next = {}) { context = next; renderLog(); },
  clearLog() { state.logs.splice(0); renderLog(); },
  async copyLog() {
    try { await copyText(JSON.stringify(state.logs, null, 2)); }
    catch (error) { document.getElementById("socketStatus").textContent = error.message; }
  },
  selectLogEntry(event, matchElement) {
    const button = matchElement || event.target.closest(".socket-log-entry");
    const entry = state.logs.find((item) => item.id === button?.dataset.logId);
    if (entry) { context.editor?.setValue(entry); state.selectedLog = entry.id; }
  },
  receive(entry) {
    if (!entry?.id || state.logs.some((item) => item.id === entry.id)) return;
    state.logs.push(entry);
    renderLog();
  }
};
export default actions;
