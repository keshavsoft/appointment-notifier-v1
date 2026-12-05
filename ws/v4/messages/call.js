import { getConnection } from "../registry.js";
import { sendToDisplay } from "../broadcast.js";
import { send, sendError } from "../utils/send.js";

export function call(message, ws) {
  const sender = getConnection(ws.oid);
  if (!sender || sender.ws !== ws || !["dr", "mobile"].includes(sender.role)) {
    return sendError(ws, "Only an active doctor/mobile connection can call a token.");
  }

  const displayId = String(message.displayId || "").trim();
  const number = String(message.number || "").trim();
  if (!displayId) return sendError(ws, "Select a display first.");
  if (!/^\d{1,3}$/.test(number)) return sendError(ws, "Enter a valid token number.");

  const delivered = sendToDisplay(displayId, {
    type: "state",
    cause: "call",
    announcement: { number, sentAt: Date.now(), from: sender.role }
  });

  if (!delivered) return sendError(ws, "The selected display is offline.");

  send(ws, { type: "callResult", displayId, number, delivered: true });
}
