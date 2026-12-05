import { getActiveConnections } from "./registry.js";

export function broadcastGlobal(data, except = null) {
  const payload = JSON.stringify(data);
  for (const record of getActiveConnections()) {
    if (record.ws !== except) record.ws.send(payload);
  }
}

export function broadcastRoom(roomNumber, data, except = null) {
  const room = String(roomNumber || "").trim();
  if (!room) return 0;
  const payload = JSON.stringify(data);
  let delivered = 0;
  for (const record of getActiveConnections()) {
    if (record.role === "display" && record.roomNumber === room && record.ws !== except) {
      record.ws.send(payload);
      delivered += 1;
    }
  }
  return delivered;
}

export function getOnlineCounts() {
  const counts = { total: 0, display: 0, dr: 0, mobile: 0 };
  for (const record of getActiveConnections()) {
    counts.total += 1;
    if (Object.hasOwn(counts, record.role)) counts[record.role] += 1;
  }
  return counts;
}

export function notifyGlobalPresence() {
  broadcastGlobal({ type: "presence", scope: "global", ...getOnlineCounts() });
}
