import { state, copyText } from "../shared.js";

let context = {};

function renderLog() {
  const list = document.getElementById("socketLogList");
  if (!list) return;
  list.replaceChildren();

  if (!state.logs.length) {
    const empty = document.createElement("div");
    empty.className = "text-secondary small py-4 text-center";
    empty.textContent = "Initialize a Display or Doctor to begin.";
    list.append(empty);
    return;
  }

  for (const entry of state.logs) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `socket-log-entry ${entry.direction}`;
    button.dataset.logId = entry.id;
    const top = document.createElement("span");
    top.className = "log-meta";
    top.textContent = `${entry.direction.toUpperCase()} · ${entry.role.toUpperCase()} · ${entry.at}`;
    const preview = document.createElement("code");
    preview.textContent = JSON.stringify(entry.data);
    button.append(top, preview);
    list.append(button);
  }
}

export const actions = {
  setContext(next = {}) { context = next; renderLog(); },

  switchTab(event, matchElement) {
    const tab = matchElement || event.target.closest("[data-tab]");
    if (!tab) return;
    document.querySelectorAll("[data-tab]").forEach((item) => {
      const active = item === tab;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
      const panel = document.getElementById(`panel-${item.dataset.tab}`);
      if (panel) {
        panel.hidden = !active;
        panel.classList.toggle("active", active);
      }
    });
    window.dispatchEvent(new CustomEvent("ws-lab:tab-change", { detail: { tab: tab.dataset.tab } }));
  },

  clearLog() {
    state.logs.splice(0);
    renderLog();
    context.editor?.setValue({ note: "Select a message to inspect its JSON." });
  },

  copyLog() {
    copyText(JSON.stringify(state.logs.map(({ direction, role, at, data }) => ({ direction, role, at, data })), null, 2));
  },

  selectLogEntry(event, matchElement) {
    const button = matchElement || event.target.closest(".socket-log-entry");
    const entry = state.logs.find((item) => item.id === button?.dataset.logId);
    if (!entry) return;
    context.editor?.setValue(entry.data);
    state.selectedLog = entry.id;
  }
};

window.addEventListener("ws-lab:log", renderLog);
export default actions;
