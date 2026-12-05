import { getConnection } from "../registry.js";
import { send, sendError, getActiveSender } from "../utils/send.js";

export function updateDisplay(message, ws) {
  const sender = getActiveSender(ws, ["dr", "mobile"]);
  if (!sender) return sendError(ws, "Only an active doctor/mobile connection can select a display.");

  const oid = String(message.oid || "").trim();
  const displayId = String(message.displayId || "").trim();
  if (!oid || !displayId) return sendError(ws, "Both display OID and Display ID are required.");

  const display = getConnection(oid);
  if (!display || display.ws?.readyState !== 1 || display.role !== "display" || display.displayId !== displayId) {
    return sendError(ws, "The display is not connected or its identifiers do not match.");
  }

  send(ws, {
    type: "displayUpdated",
    selected: {
      oid: display.oid,
      connectionNumber: display.connectionNumber,
      displayId: display.displayId
    }
  });
}
