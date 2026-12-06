import { randomUUID } from "node:crypto";

// One Map contains every initialized, live Socket.IO connection.
// The private OID is the Map key; HUID is the human-friendly connection number.
export const connectedClients = new Map();

let nextHuid = 1;
let nextChannelId = 1;

export function registerConnection(socket, role) {
  if (!["display", "doctor"].includes(role)) {
    throw new Error(`Unsupported role: ${role}`);
  }

  const record = {
    socket,
    oid: randomUUID(),
    huid: nextHuid++,
    role
  };

  if (role === "display") record.channelIds = [];

  connectedClients.set(record.oid, record);
  socket.data.oid = record.oid;
  socket.data.role = role;
  return record;
}

export function unregisterConnection(socket) {
  const record = connectedClients.get(socket?.data?.oid);
  if (!record || record.socket !== socket) return null;
  connectedClients.delete(record.oid);
  return record;
}

export function getConnection(oid) {
  return connectedClients.get(String(oid || "").trim()) || null;
}

export function getActiveSender(socket, allowedRoles = []) {
  const record = getConnection(socket?.data?.oid);
  if (!record || record.socket !== socket || !socket.connected) return null;
  if (allowedRoles.length && !allowedRoles.includes(record.role)) return null;
  return record;
}

export function getActiveConnections() {
  return [...connectedClients.values()].filter((record) => record.socket?.connected);
}

export function getAvailableChannels() {
  const channels = [];
  for (const record of getActiveConnections()) {
    if (record.role !== "display") continue;
    for (const channelId of record.channelIds) channels.push({ channelId });
  }
  return channels.sort((a, b) => a.channelId - b.channelId);
}

export function getNextChannelId() {
  return nextChannelId;
}

export function addChannelToDisplay(display, channelId) {
  if (!display || display.role !== "display") return false;
  if (findDisplayByChannelId(channelId)) return false;
  display.channelIds.push(channelId);
  nextChannelId = Math.max(nextChannelId, channelId + 1);
  return true;
}

export function findDisplayByChannelId(channelId) {
  for (const record of getActiveConnections()) {
    if (record.role === "display" && record.channelIds.includes(channelId)) return record;
  }
  return null;
}

export function resetRegistryForTests() {
  connectedClients.clear();
  nextHuid = 1;
  nextChannelId = 1;
}
