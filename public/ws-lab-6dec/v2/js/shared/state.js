const listeners = new Set();
const connections = new Map();
let nextLocalId = 1;
let latestServerConnections = [];

export function createLocalConnection(role, ws) {
  const record = { localId: nextLocalId++, role, ws, oid: null, connectionNumber: null, displayId: null, serverState: "connecting" };
  connections.set(record.localId, record);
  notify();
  return record;
}

export function getConnection(localId) {
  return connections.get(Number(localId)) || null;
}

export function getConnections() {
  return [...connections.values()];
}

export function getOpenConnections(role) {
  return getConnections().filter((record) => record.ws.readyState === WebSocket.OPEN && (!role || record.role === role));
}

export function setServerIdentity(record, data) {
  Object.assign(record, {
    oid: data.oid,
    connectionNumber: data.connectionNumber,
    role: data.role,
    displayId: data.displayId ?? null,
    serverState: "connected"
  });
  notify();
}

export function setConnectionState(record, serverState) {
  record.serverState = serverState;
  notify();
}

export function setLatestServerConnections(data) {
  latestServerConnections = Array.isArray(data.connections) ? data.connections : [];
  notify();
}

export function getLatestServerConnections() {
  return latestServerConnections;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  for (const listener of listeners) listener();
}
