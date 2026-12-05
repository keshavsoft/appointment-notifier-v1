import { sendToDisplay } from "../broadcast.js";
import { send, sendError, getActiveSender } from "../utils/send.js";

export function call(message, ws) {
  const sender = getActiveSender(ws, ["dr", "mobile"]);
  if (!sender) return sendError(ws, "Only an active doctor/mobile connection can send a call.");

  const displayId = String(message.displayId || "").trim();
  const number = String(message.number || "").trim();
  if (!displayId) return sendError(ws, "Display ID is required.");
  if (!/^\d{1,3}$/.test(number)) return sendError(ws, "Enter a token number containing 1 to 3 digits.");

  const delivered = sendToDisplay(displayId, {
    type: "state",
    cause: "call",
    displayId,
    announcement: { number, sentAt: Date.now(), from: sender.role }
  });

  if (!delivered) return sendError(ws, "The selected display is offline.");
  send(ws, { type: "callResult", displayId, number, delivered: true });
}
