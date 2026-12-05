import { getConnection, sendToRecord } from "../../registry.js";
import { broadcastGlobal, broadcastRoom, notifyGlobalPresence } from "../../broadcast.js";

function sendError(ws, message) {
  if (ws.readyState === 1) ws.send(JSON.stringify({ type: "error", message }));
}

function handlePair(message, ws) {
  const doctor = getConnection(ws.oid);
  if (!doctor || doctor.ws !== ws || !["dr", "mobile"].includes(doctor.role)) {
    return sendError(ws, "Only an active doctor/mobile connection can pair a display.");
  }

  const displayOid = String(message.displayOid || "").trim();
  const roomNumber = String(message.roomNumber || "").trim();
  if (!displayOid) return sendError(ws, "Display OID is required.");
  if (!roomNumber || roomNumber.length > 24) return sendError(ws, "Room number must contain 1 to 24 characters.");

  const display = getConnection(displayOid);
  if (!display || display.role !== "display" || display.ws?.readyState !== 1) {
    return sendError(ws, "The display OID is not connected. Check the OID and try again.");
  }

  // The room belongs to the display record only. Doctor records remain room-agnostic.
  display.roomNumber = roomNumber;
  sendToRecord(display, {
    type: "paired",
    oid: display.oid,
    roomNumber,
    announcement: display.lastCall
  });
  sendToRecord(doctor, {
    type: "paired",
    displayOid: display.oid,
    roomNumber
  });
  broadcastGlobal({ type: "displayRoomChanged", displayOid: display.oid, roomNumber });
}

function handleCall(message, ws) {
  const sender = getConnection(ws.oid);
  if (!sender || sender.ws !== ws || !["dr", "mobile"].includes(sender.role)) {
    return sendError(ws, "Only an active doctor/mobile connection can send a call.");
  }

  const displayOid = String(message.displayOid || "").trim();
  const number = String(message.number || "").trim();
  if (!/^\d{1,3}$/.test(number)) return sendError(ws, "Enter a valid token number.");

  const display = getConnection(displayOid);
  if (!display || display.role !== "display" || display.ws?.readyState !== 1) {
    return sendError(ws, "The selected display is not connected.");
  }
  if (!display.roomNumber) return sendError(ws, "Assign a room to this display before calling a token.");

  const announcement = {
    number,
    roomNumber: display.roomNumber,
    displayOid: display.oid,
    sentAt: Date.now(),
    from: sender.role
  };
  display.lastCall = announcement;
  sendToRecord(display, { type: "state", cause: "call", roomNumber: display.roomNumber, announcement });
  sendToRecord(sender, {
    type: "callResult",
    displayOid: display.oid,
    roomNumber: display.roomNumber,
    number,
    delivered: true
  });
}

export function onMessage(raw, ws) {
  let message;
  try {
    message = JSON.parse(raw.toString());
  } catch {
    return sendError(ws, "Message must be valid JSON.");
  }

  if (message.type === "pair") return handlePair(message, ws);
  if (message.type === "call") return handleCall(message, ws);
  if (message.type === "global" && message.action === "ping") {
    ws.send(JSON.stringify({ type: "pong", at: Date.now() }));
    return;
  }
  return sendError(ws, `Unknown message type: ${String(message.type || "(missing)")}`);
}
