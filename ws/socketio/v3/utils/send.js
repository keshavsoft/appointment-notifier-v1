export function send(socket, message) {
  if (socket?.connected) socket.emit("message", message);
}

export function sendError(socket, code, message) {
  send(socket, { type: "system.error", code, message });
}
