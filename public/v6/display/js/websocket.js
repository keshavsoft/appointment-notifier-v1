export function createWebSocket(handlers) {
  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  const socket = new WebSocket(`${protocol}//${location.host}/ws?role=display`);
  socket.onopen = handlers.onOpen;
  socket.onclose = handlers.onClose;
  socket.onerror = handlers.onError;
  socket.onmessage = handlers.onMessage;
  return socket;
}
export function closeWebSocket(socket) {
  if (!socket) return;
  socket.onopen = socket.onclose = socket.onerror = socket.onmessage = null;
  socket.close();
}
