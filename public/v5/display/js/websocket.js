export function createWebSocket(oid, handlers) {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const params = new URLSearchParams({ role: "display" });
  if (oid) params.set("oid", oid);
  const socket = new WebSocket(`${protocol}//${window.location.host}/ws?${params}`);
  socket.onopen = handlers.onOpen;
  socket.onclose = handlers.onClose;
  socket.onmessage = handlers.onMessage;
  socket.onerror = handlers.onError;
  return socket;
}

export function closeWebSocket(socket) {
  if (!socket) return;
  socket.onopen = socket.onclose = socket.onmessage = socket.onerror = null;
  socket.close();
}
