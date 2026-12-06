import { state, addLog, emit } from "./state.js";

function getSocketIoClient() {
  if (typeof window.io !== "function") throw new Error("Socket.IO browser client is unavailable. Check /socket.io/socket.io.js.");
  return window.io;
}

export function connectAndInitialize(role) {
  const existing = state.connection;
  if (existing?.socket?.connected || existing?.status === "connecting") {
    addLog("system", role, { event: "already-connected", note: "This page already has an active Socket.IO connection." });
    return existing;
  }

  const socket = getSocketIoClient()({ autoConnect: false });
  const record = { role, socket, status: "connecting", identity: null };
  state.role = role;
  state.connection = record;
  addLog("system", role, { event: "connecting", transport: "Socket.IO", path: "/socket.io" });
  emit("connection", { role, status: "connecting" });

  socket.on("connect", () => {
    record.status = "open";
    addLog("system", role, { event: "connected", socketId: socket.id, transport: socket.io.engine?.transport?.name });
    sendMessage({ type: `${role}.init` });
    emit("connection", { role, status: "open" });
  });

  socket.on("message", (data) => {
    if (data?.type === `${role}.ready`) {
      record.identity = data;
      emit("connection", { role, status: "initialized", identity: data });
    }
    addLog("incoming", role, data);
    emit("message", { role, record, data });
  });

  socket.on("connect_error", (error) => {
    record.status = "error";
    addLog("system", role, { event: "connect_error", message: error.message });
    emit("connection", { role, status: "error", message: error.message });
  });

  socket.on("disconnect", (reason) => {
    record.status = "closed";
    record.identity = null;
    addLog("system", role, { event: "disconnect", reason });
    emit("connection", { role, status: "closed", reason });
  });

  socket.connect();
  return record;
}

export function sendMessage(message) {
  const record = state.connection;
  if (!record?.socket?.connected) {
    addLog("system", state.role, { error: "No connected Socket.IO connection. Initialize this page first." });
    return false;
  }
  record.socket.emit("message", message);
  addLog("outgoing", record.role, message);
  return true;
}

export function disconnect() {
  state.connection?.socket?.disconnect();
}
