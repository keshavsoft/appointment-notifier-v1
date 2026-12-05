import { randomUUID } from "node:crypto";

// The only connection registry in V3: OID -> one live connection record.
// roomNumber is metadata on a DISPLAY record; it is not a second index.
export const connectedClients = new Map();

export function registerConnection(ws, requestedOid, role = "client") {
  const cleanRole = String(role || "client").trim();
  const oid = String(requestedOid || "").trim() || randomUUID();
  const previous = connectedClients.get(oid);

  // Do not allow a different role to take over an existing OID.
  if (previous && previous.role !== cleanRole) {
    throw new Error("OID is already registered to another role.");
  }

  const record = previous || {
    oid,
    role: cleanRole,
    roomNumber: "",
    connectedAt: Date.now(),
    lastCall: null
  };

  // A reconnect can replace the socket while retaining the same OID/record.
  record.ws = ws;
  record.lastSeenAt = Date.now();
  connectedClients.set(oid, record);
  ws.oid = oid;
  ws.role = cleanRole;
  return record;
}

export function unregisterConnection(ws) {
  const record = connectedClients.get(ws.oid);
  if (!record || record.ws !== ws) return null;
  connectedClients.delete(ws.oid);
  return record;
}

export function getConnection(oid) {
  return connectedClients.get(String(oid || "").trim()) || null;
}

export function getActiveConnections() {
  return [...connectedClients.values()].filter((record) => record.ws?.readyState === 1);
}

export function sendToRecord(record, data) {
  if (record?.ws?.readyState === 1) record.ws.send(JSON.stringify(data));
}
