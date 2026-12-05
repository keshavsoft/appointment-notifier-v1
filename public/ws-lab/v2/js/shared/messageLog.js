import { $ } from "./dom.js";

const entries = [];
const listeners = new Set();

export function addLog(direction, client, data) {
  const entry = { direction, label: client ? `${client.role} #${client.connectionNumber ?? client.localId}` : "SYSTEM", time: new Date().toLocaleTimeString(), data };
  entries.unshift(entry);
  renderEntry(entry);
  for (const listener of listeners) listener(entry);
}

function renderEntry(item) {
  const root = $("messageLog");
  if (root.classList.contains("empty-state")) {
    root.classList.remove("empty-state");
    root.textContent = "";
  }
  const article = document.createElement("article");
  article.className = `log-entry ${item.direction}`;
  const head = document.createElement("div");
  head.className = "log-head";
  const label = document.createElement("span");
  const strong = document.createElement("b");
  strong.textContent = item.direction.toUpperCase();
  label.append(strong, document.createTextNode(` · ${item.label}`));
  const time = document.createElement("span");
  time.textContent = item.time;
  head.append(label, time);
  const pre = document.createElement("pre");
  pre.textContent = JSON.stringify(item.data, null, 2);
  article.append(head, pre);
  root.prepend(article);
}

export function clearLog() {
  entries.length = 0;
  const root = $("messageLog");
  root.className = "message-log empty-state";
  root.textContent = "Log cleared.";
}

export function copyLog() {
  return navigator.clipboard.writeText(entries.map((item) => `${item.direction.toUpperCase()} · ${item.label}\n${JSON.stringify(item.data, null, 2)}`).join("\n\n"));
}

export function subscribeLog(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
