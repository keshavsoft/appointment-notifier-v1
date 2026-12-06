import { getActiveConnection, getConnection } from "../registry.js";
import { createDisplayChannel } from "../channels/createChannel.js";
import { joinClientToChannel } from "../channels/joinChannel.js";
import { send, sendError } from "../utils/send.js";

export function doctorJoinChannel(message, socket) {
  const doctor = getActiveConnection(socket, ["doctor"]);
  if (!doctor) return sendError(socket, "doctor.initialize.required", "Initialize Doctor first.");

  const oid = String(message.oid || "").trim();
  const display = getConnection(oid);
  if (!display || display.role !== "display" || !display.socket.connected) {
    return sendError(socket, "display.not.available", "The Display OID does not identify an active Display.");
  }

  const channel = createDisplayChannel(display);
  joinClientToChannel(channel.channelId, socket);

  send(display.socket, {
    type: "display.channel.ready",
    channelId: channel.channelId,
    doctorHuid: doctor.huid
  });

  send(socket, {
    type: "doctor.channel.ready",
    channelId: channel.channelId,
    displayHuid: display.huid
  });
}
