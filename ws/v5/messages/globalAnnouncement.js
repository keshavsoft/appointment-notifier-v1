import { broadcastGlobal } from "../broadcast.js";
import { send, sendError, getActiveSender } from "../utils/send.js";

export function globalAnnouncement(message, ws) {
  const sender = getActiveSender(ws, ["dr", "mobile"]);
  if (!sender) return sendError(ws, "Only an active doctor/mobile connection can send a global announcement.");

  const number = String(message.number || "").trim();
  if (!/^\d{1,3}$/.test(number)) return sendError(ws, "Enter a token number containing 1 to 3 digits.");

  const deliveredCount = broadcastGlobal({
    type: "state",
    cause: "global",
    announcement: { number, sentAt: Date.now(), from: sender.role, global: true }
  });
  send(ws, { type: "globalResult", number, delivered: true, deliveredCount });
}
