export function send(socket, data) {
  if (socket?.connected) socket.emit("message", data);
}

export function sendError(socket, code, message) {
  send(socket, { type: "system.error", code, message });
}
