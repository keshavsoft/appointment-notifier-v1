import { broadcastGlobal } from "../broadcast.js";
import { getConnection } from "../registry.js";
import { send, sendError } from "../utils/send.js";

export function globalAnnouncement(message, ws) {
  const sender = getConnection(ws.oid);
  if (!sender || sender.ws !== ws || !["dr", "mobile"].includes(sender.role)) {
    return sendError(ws, "Only an active doctor/mobile connection can send an announcement.");
  }

  const number = String(message.number || "").trim();
  if (!/^\d{1,3}$/.test(number)) return sendError(ws, "Enter a valid token number.");

  broadcastGlobal({
    type: "state",
    cause: "global",
    announcement: { number, sentAt: Date.now(), from: sender.role, global: true }
  });
  send(ws, { type: "globalResult", number, delivered: true });
}
