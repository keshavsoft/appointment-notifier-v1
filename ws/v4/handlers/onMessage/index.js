import { send, sendError } from "../../utils/send.js";
import { selectDisplay } from "../../messages/selectDisplay.js";
import { call } from "../../messages/call.js";
import { globalAnnouncement } from "../../messages/globalAnnouncement.js";

export function onMessage(raw, ws) {
  let message;
  try {
    message = JSON.parse(raw.toString());
  } catch {
    return sendError(ws, "Message must be valid JSON.");
  }

  switch (message.type) {
    case "selectDisplay":
      return selectDisplay(message, ws);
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
