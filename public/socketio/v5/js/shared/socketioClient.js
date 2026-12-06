export function createChannelSocket(handlers) {
  const socket = window.io({ autoConnect: false });

  socket.on("connect", () => handlers.onConnect?.(socket));
  socket.on("disconnect", (reason) => handlers.onDisconnect?.(reason, socket));
  socket.on("connect_error", (error) => handlers.onError?.(error, socket));
  socket.on("message", (message) => handlers.onMessage?.(message, socket));

  socket.connect();
  return socket;
}

export function closeChannelSocket(socket) {
  if (!socket) return;
  socket.off("connect");
  socket.off("disconnect");
  socket.off("connect_error");
  socket.off("message");
  socket.disconnect();
}

export function emitMessage(socket, payload) {
  if (!socket?.connected) return false;
  socket.emit("message", payload);
  return true;
}
