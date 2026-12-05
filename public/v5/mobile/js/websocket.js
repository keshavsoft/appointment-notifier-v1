export function createMobileWebSocket(oid, handlers) {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const params = new URLSearchParams({ role: "mobile" });
  if (oid) params.set("oid", oid);
  const socket = new WebSocket(`${protocol}//${window.location.host}/ws?${params}`);
  socket.onopen = handlers.onOpen;
  socket.onclose = handlers.onClose;
  socket.onerror = handlers.onError;
  socket.onmessage = handlers.onMessage;
  return socket;
}
export function closeMobileWebSocket(socket) {
  if (!socket) return;
  socket.onopen = socket.onclose = socket.onerror = socket.onmessage = null;
  socket.close();
}
