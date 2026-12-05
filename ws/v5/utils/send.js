import { getConnection } from "../registry.js";

export function send(ws, data) {
  if (ws?.readyState === 1) ws.send(JSON.stringify(data));
}

export function sendError(ws, message) {
  send(ws, { type: "error", message });
}

export function getActiveSender(ws, allowedRoles = []) {
  const record = getConnection(ws?.oid);
  if (!record || record.ws !== ws || ws.readyState !== 1) return null;
  if (allowedRoles.length && !allowedRoles.includes(record.role)) return null;
  return record;
}
