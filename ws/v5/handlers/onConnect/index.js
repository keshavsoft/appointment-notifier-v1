import { registerConnection, getOnlineCounts } from "../../registry.js";
import { notifyGlobalPresence } from "../../broadcast.js";
import { send } from "../../utils/send.js";

const ALLOWED_ROLES = new Set(["display", "dr", "mobile"]);

export function onConnect(ws, req) {
  ws.isAlive = true;
  ws.on("pong", () => { ws.isAlive = true; });

  const url = new URL(req.url, "http://localhost");
  const role = String(url.searchParams.get("role") || "").trim();
  if (!ALLOWED_ROLES.has(role)) {
    ws.close(1008, "Role must be display, dr, or mobile.");
    return;
  }

  const record = registerConnection(ws, role);
  send(ws, {
    type: "connected",
    oid: record.oid,
    connectionNumber: record.connectionNumber,
    role: record.role,
    displayId: record.displayId,
    online: getOnlineCounts()
  });
  notifyGlobalPresence();
}
