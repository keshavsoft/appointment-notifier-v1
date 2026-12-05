import { randomUUID } from "node:crypto";

// One registry for every live WebSocket connection.
export const connectedClients = new Map();

let nextConnectionNumber = 1;
let nextDisplayNumber = 1;

export function registerConnection(ws, role) {
  const oid = randomUUID();
  const connectionNumber = nextConnectionNumber++;
  const displayId = role === "display"
    ? `DISPLAY-${String(nextDisplayNumber++).padStart(3, "0")}`
    : null;

  const record = { ws, oid, connectionNumber, role, displayId };
  connectedClients.set(oid, record);
  ws.oid = oid;
  ws.role = role;
  return record;
}

export function unregisterConnection(ws) {
  const record = connectedClients.get(ws?.oid);
  if (!record || record.ws !== ws) return null;
  connectedClients.delete(record.oid);
  return record;
}

export function getConnection(oid) {
  return connectedClients.get(String(oid || "").trim()) || null;
}

export function getActiveConnections() {
  return [...connectedClients.values()].filter((record) => record.ws?.readyState === 1);
}

export function getDisplay(displayId) {
  const id = String(displayId || "").trim();
  return getActiveConnections().find(
    (record) => record.role === "display" && record.displayId === id
  ) || null;
}

export function getOnlineCounts() {
  const counts = { total: 0, display: 0, dr: 0, mobile: 0 };
  for (const record of getActiveConnections()) {
    counts.total += 1;
    if (Object.hasOwn(counts, record.role)) counts[record.role] += 1;
  }
  return counts;
}

// Expose identifiers for protocol inspection, but never serialize the live ws object.
export function getConnectionSummaries() {
  return getActiveConnections().map(({ oid, connectionNumber, role, displayId }) => ({
    oid,
    connectionNumber,
    role,
    displayId
  }));
}

// Test helper; not used by application handlers.
export function resetRegistryForTests() {
  connectedClients.clear();
  nextConnectionNumber = 1;
  nextDisplayNumber = 1;
}
