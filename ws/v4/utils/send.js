export function send(ws, data) {
  if (ws?.readyState === 1) ws.send(JSON.stringify(data));
}

export function sendError(ws, message) {
  send(ws, { type: "error", message });
}
