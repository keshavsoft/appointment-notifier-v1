import { registerConnection } from "../../registry.js";
import { getOnlineCounts, notifyGlobalPresence } from "../../broadcast.js";

export function onConnect(ws, req) {
  ws.isAlive = true;
  ws.on("pong", () => { ws.isAlive = true; });

  const url = new URL(req.url, "http://localhost");
  const role = url.searchParams.get("role") || "client";
  const requestedOid = url.searchParams.get("oid") || "";
  let record;
  try {
    record = registerConnection(ws, requestedOid, role);
  } catch (error) {
    ws.close(1008, error.message);
    return;
  }

  ws.send(JSON.stringify({
    type: "connected",
    oid: record.oid,
    role: record.role,
    roomNumber: record.role === "display" ? record.roomNumber : "",
    announcement: record.role === "display" ? record.lastCall : null,
    online: getOnlineCounts()
  }));
  notifyGlobalPresence();
}
