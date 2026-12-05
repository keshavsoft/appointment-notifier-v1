const clients = new Map();
let nextLocalId = 1;
let lastConnectionsPayload = null;

const $ = (id) => document.getElementById(id);
const logRoot = $("messageLog");

function log(direction, client, data, kind = "") {
  const entry = document.createElement("article");
  entry.className = `log-entry ${kind || direction}`;
  const head = document.createElement("div");
  head.className = "log-head";
  const label = document.createElement("span");
  const time = new Date().toLocaleTimeString();
  label.innerHTML = `<b>${direction.toUpperCase()}</b> · ${escapeHtml(client?.label || "SYSTEM")}`;
  const stamp = document.createElement("span");
  stamp.textContent = time;
  head.append(label, stamp);
  const pre = document.createElement("pre");
  const json = JSON.stringify(data, null, 2);
  pre.textContent = json;
  const copy = document.createElement("button");
  copy.className = "mini-button";
  copy.textContent = "Copy JSON";
  copy.addEventListener("click", async () => {
    await navigator.clipboard.writeText(json);
    copy.textContent = "Copied";
  });
  head.append(copy);
  entry.append(head, pre);
  if (logRoot.querySelector(".empty-state")) logRoot.innerHTML = "";
  logRoot.prepend(entry);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function selectedClient() {
  return clients.get(Number($("activeClient").value)) || null;
}

function send(client, message) {
  if (!client || client.ws.readyState !== WebSocket.OPEN) {
    log("system", client, { error: "Choose an open connection first." }, "system");
    return;
  }
  client.ws.send(JSON.stringify(message));
  log("outgoing", client, message);
}

function renderClients() {
  const list = $("clients");
  const select = $("activeClient");
  const previous = select.value;
  const records = [...clients.values()];
  $("connectionCount").textContent = String(records.filter((item) => item.ws.readyState === WebSocket.OPEN).length);
  select.innerHTML = "";
  if (!records.length) {
    select.add(new Option("Connect a client first", ""));
    select.disabled = true;
    list.className = "client-list empty-state";
    list.textContent = "No connections yet. Create a Display or Doctor connection above.";
  } else {
    select.disabled = false;
    records.forEach((client) => {
      const state = client.ws.readyState === WebSocket.OPEN ? "online" : "connecting / closed";
      const option = new Option(`${client.label} · ${state}`, String(client.localId));
      select.add(option);
    });
    if (records.some((item) => String(item.localId) === previous)) select.value = previous;
    list.className = "client-list";
    list.innerHTML = "";
    records.forEach((client) => {
      const card = document.createElement("div");
      card.className = "client-card";
      const main = document.createElement("div");
      main.className = "client-main";
      const pill = document.createElement("span");
      pill.className = "pill";
      pill.textContent = client.role.toUpperCase();
      const details = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = client.label;
      const sub = document.createElement("small");
      sub.textContent = client.info || `Local connection ${client.localId} · ${client.ws.readyState === WebSocket.OPEN ? "OPEN" : "CONNECTING/CLOSED"}`;
      details.append(title, sub);
      main.append(pill, details);
      const actions = document.createElement("div");
      actions.className = "client-actions";
      const use = document.createElement("button");
      use.className = "mini-button";
      use.textContent = "Use this client";
      use.addEventListener("click", () => { select.value = String(client.localId); updateButtons(); });
      const close = document.createElement("button");
      close.className = "mini-button";
      close.textContent = "Disconnect";
      close.disabled = client.ws.readyState !== WebSocket.OPEN;
      close.addEventListener("click", () => client.ws.close(1000, "Closed from test bench"));
      actions.append(use, close);
      card.append(main, actions);
      list.append(card);
    });
  }
  updateButtons();
  $("serverDot").style.background = records.some((item) => item.ws.readyState === WebSocket.OPEN) ? "var(--green)" : "#66778b";
  $("serverState").textContent = `${records.filter((item) => item.ws.readyState === WebSocket.OPEN).length} open test connection(s)`;
}

function updateButtons() {
  const client = selectedClient();
  const open = Boolean(client && client.ws.readyState === WebSocket.OPEN);
  ["getConnections", "updateDisplay", "sendCall", "sendGlobal", "sendRaw"].forEach((id) => { $(id).disabled = !open; });
}

function connect(role) {
  const localId = nextLocalId++;
  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  const ws = new WebSocket(`${protocol}//${location.host}/ws-lab-socket?role=${encodeURIComponent(role)}`);
  const client = { localId, role, ws, label: `Local ${role} #${localId}`, info: "Connecting…" };
  clients.set(localId, client);
  renderClients();
  log("system", client, { event: "connecting", url: ws.url }, "system");

  ws.addEventListener("open", () => {
    client.info = "WebSocket open · waiting for connected message";
    log("system", client, { event: "open", readyState: ws.readyState }, "system");
    renderClients();
  });
  ws.addEventListener("message", (event) => {
    let data;
    try { data = JSON.parse(event.data); } catch { data = { raw: event.data }; }
    if (data.type === "connected") {
      client.oid = data.oid;
      client.connectionNumber = data.connectionNumber;
      client.displayId = data.displayId;
      client.label = `#${data.connectionNumber} · ${role}${data.displayId ? ` · ${data.displayId}` : ""}`;
      client.info = `OID: ${data.oid}`;
      if (role === "display") {
        $("displayOid").value = data.oid;
        $("displayId").value = data.displayId || "";
        $("callDisplayId").value = data.displayId || "";
      }
    }
    if (data.type === "connectionsList") {
      lastConnectionsPayload = data;
      $("connectionsJson").textContent = JSON.stringify(data, null, 2);
    }
    if (data.type === "displayUpdated") {
      $("callDisplayId").value = data.selected.displayId;
    }
    log("incoming", client, data);
    renderClients();
  });
  ws.addEventListener("close", (event) => {
    client.info = `Closed · code ${event.code}${event.reason ? ` · ${event.reason}` : ""}`;
    log("system", client, { event: "close", code: event.code, reason: event.reason }, "system");
    renderClients();
  });
  ws.addEventListener("error", () => {
    log("system", client, { event: "websocket-error", note: "See browser DevTools for transport details." }, "system");
  });
}

document.querySelectorAll("[data-connect]").forEach((button) => {
  button.addEventListener("click", () => connect(button.dataset.connect));
});
$("activeClient").addEventListener("change", updateButtons);
$("getConnections").addEventListener("click", () => send(selectedClient(), { type: "getConnections" }));
$("updateDisplay").addEventListener("click", () => send(selectedClient(), {
  type: "updateDisplay",
  oid: $("displayOid").value.trim(),
  displayId: $("displayId").value.trim()
}));
$("sendCall").addEventListener("click", () => send(selectedClient(), {
  type: "call",
  displayId: $("callDisplayId").value.trim(),
  number: $("tokenNumber").value.trim()
}));
$("sendGlobal").addEventListener("click", () => send(selectedClient(), {
  type: "globalAnnouncement",
  number: $("globalNumber").value.trim()
}));
$("sendRaw").addEventListener("click", () => {
  try { send(selectedClient(), JSON.parse($("rawJson").value)); }
  catch (error) { log("system", selectedClient(), { error: `Invalid JSON: ${error.message}` }, "system"); }
});
$("formatJson").addEventListener("click", () => {
  try { $("rawJson").value = JSON.stringify(JSON.parse($("rawJson").value), null, 2); }
  catch (error) { log("system", null, { error: `Invalid JSON: ${error.message}` }, "system"); }
});
$("copyRaw").addEventListener("click", async () => navigator.clipboard.writeText($("rawJson").value));
$("copyLog").addEventListener("click", async () => {
  const text = [...logRoot.querySelectorAll(".log-entry")].map((entry) => entry.querySelector("pre")?.textContent || "").join("\n\n");
  await navigator.clipboard.writeText(text);
});
$("clearLog").addEventListener("click", () => { logRoot.innerHTML = '<div class="empty-state">Log cleared.</div>'; });

renderClients();
