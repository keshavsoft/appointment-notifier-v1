import { send, sendError } from "../../utils/send.js";
import { getConnections } from "../../messages/getConnections.js";
import { updateDisplay } from "../../messages/updateDisplay.js";
import { call } from "../../messages/call.js";
import { globalAnnouncement } from "../../messages/globalAnnouncement.js";

export function onMessage(raw, ws) {
  let message;
  try {
    message = JSON.parse(raw.toString());
  } catch {
    return sendError(ws, "Message must be valid JSON.");
  }

  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return sendError(ws, "Message must be a JSON object.");
  }

  switch (message.type) {
    case "getConnections":
      return getConnections(message, ws);
    case "updateDisplay":
      return updateDisplay(message, ws);
    case "call":
      return call(message, ws);
    case "globalAnnouncement":
      return globalAnnouncement(message, ws);
    case "ping":
      return send(ws, { type: "pong", at: Date.now() });
    default:
      return sendError(ws, `Unknown message type: ${String(message.type || "(missing)")}`);
  }
}
