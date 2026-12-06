import { randomUUID } from "node:crypto";

export const connections = new Map();
let nextHuid = 1;

export function registerConnection(socket, role) {
  const record = { socket, oid: randomUUID(), huid: nextHuid++, role, channelIds: [] };
  connections.set(record.oid, record);
  socket.data.oid = record.oid;
  socket.data.role = role;
  return record;
}

export function getConnection(oid) {
  return connections.get(String(oid || "").trim()) || null;
}

export function getActiveConnection(socket, roles = []) {
  const record = getConnection(socket?.data?.oid);
  if (!record || record.socket !== socket || !socket.connected) return null;
  if (roles.length && !roles.includes(record.role)) return null;
  return record;
}

export function getActiveConnections() {
  return [...connections.values()].filter(({ socket }) => socket?.connected);
}

export function removeConnection(socket) {
  const record = getActiveConnection(socket);
  if (!record) return null;
  connections.delete(record.oid);
  return record;
}

export function resetConnections() {
  connections.clear();
  nextHuid = 1;
}
