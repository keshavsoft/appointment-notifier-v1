import { getActiveConnection, getConnection } from "../registry.js";
import { ensureChannel, joinChannel } from "../channels/registry.js";
import { defaultDisplayStore } from "../storage/displayStore.js";
import { send, sendError } from "../utils/send.js";

export function doctorJoinChannel(message, socket, options = {}) {
  const doctor = getActiveConnection(socket, ["doctor"]);
  if (!doctor) return sendError(socket, "doctor.initialize.required", "Initialize Doctor first.");

  const oid = String(message.oid || message.uuid || "").trim();
  const display = getConnection(oid);
  if (!display || display.role !== "display" || !display.socket.connected) {
    return sendError(socket, "display.not.available", "The Display OID does not identify an active Display.");
  }

  const store = options.store || defaultDisplayStore;
  const persisted = store.assignChannelToDisplay(display.oid, doctor.huid);
  const channelId = persisted?.channelId;
  if (!channelId) {
    return sendError(socket, "channel.assign.failed", "Unable to assign channel for Display.");
  }

  display.channelId = channelId;
  display.doctorHuid = doctor.huid;

  ensureChannel(channelId, display);
  joinChannel(channelId, socket);

  send(display.socket, {
    type: "display.channel.ready",
    channelId,
    doctorHuid: doctor.huid
  });

  send(socket, {
    type: "doctor.channel.ready",
    channelId,
    displayHuid: display.huid
  });
}
