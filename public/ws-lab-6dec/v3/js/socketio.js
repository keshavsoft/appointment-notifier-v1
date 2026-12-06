import { state, addLog, emit } from "./shared.js";

function getSocketIoClient() {
  if (typeof window.io !== "function") throw new Error("Socket.IO browser client is unavailable. Check /socket.io/socket.io.js.");
  return window.io;
}

export function connectAndInitialize(role) {
  const existing = state.connections[role];
  if (existing?.socket?.connected || existing?.status === "connecting") {
    addLog("system", role, { event: "already-connected", note: "This tab already has an active Socket.IO connection." });
    return existing;
  }

  const io = getSocketIoClient();
  const socket = io({ autoConnect: false });
  const record = { role, socket, status: "connecting", identity: null };
  state.connections[role] = record;
  addLog("system", role, { event: "connecting", transport: "Socket.IO", path: "/socket.io" });
  emit("connection", { role, status: "connecting" });

  socket.on("connect", () => {
    record.status = "open";
    addLog("system", role, { event: "connected", socketId: socket.id, transport: socket.io.engine?.transport?.name });
    sendMessage(role, { type: `${role}.init` });
    emit("connection", { role, status: "open" });
  });

  socket.on("message", (data) => {
    if (data?.type === `${role}.ready`) {
      record.identity = data;
      emit("connection", { role, status: "initialized" });
    }
    addLog("incoming", role, data);
    emit("message", { role, record, data });
  });

  socket.on("connect_error", (error) => {
    record.status = "error";
    addLog("system", role, { event: "connect_error", message: error.message });
    emit("connection", { role, status: "error" });
  });

  socket.on("disconnect", (reason) => {
    record.status = "closed";
    record.identity = null;
    addLog("system", role, { event: "disconnect", reason });
    emit("connection", { role, status: "closed" });
  });

  socket.connect();
  return record;
}

export function sendMessage(role, message) {
  const record = state.connections[role];
  if (!record?.socket?.connected) {
    addLog("system", role, { error: "No connected Socket.IO connection. Click Init first." });
    return false;
  }
  record.socket.emit("message", message);
  addLog("outgoing", role, message);
  return true;
}

export function disconnect(role) {
  const record = state.connections[role];
  if (!record?.socket?.connected) return;
  record.socket.disconnect();
}
