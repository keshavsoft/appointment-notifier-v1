import { getConnection, getDisplay } from "../registry.js";
import { send, sendError } from "../utils/send.js";

export function selectDisplay(message, ws) {
  const sender = getConnection(ws.oid);
  if (!sender || sender.ws !== ws || !["dr", "mobile"].includes(sender.role)) {
    return sendError(ws, "Only an active doctor/mobile connection can select a display.");
  }

  const displayId = String(message.displayId || "").trim();
  const displayOid = String(message.oid || "").trim();
  if (!displayId) return sendError(ws, "Display ID is required.");

  const display = displayOid
    ? getConnection(displayOid)
    : getDisplay(displayId);

  if (
    !display ||
    display.role !== "display" ||
    display.displayId !== displayId ||
    display.ws?.readyState !== 1
  ) {
    return sendError(ws, "That display is no longer connected. Scan its current QR code.");
  }

  send(ws, {
    type: "displaySelected",
    displayId: display.displayId,
    displayConnectionNumber: display.connectionNumber
  });
}
