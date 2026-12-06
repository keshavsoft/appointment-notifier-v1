import {
  getActiveSender,
  getConnection,
  addChannelToDisplay,
  findDisplayByChannelId
} from "../registry.js";
import { send, sendError } from "../utils/send.js";
import { initializeDoctor } from "./initialize.js";

const channelRoom = (channelId) => `channel:${channelId}`;
const doctorHuidFor = (socket) => getActiveSender(socket, ["doctor"])?.huid ?? null;

function validChannelId(value) {
  const channelId = Number(value);
  return Number.isSafeInteger(channelId) && channelId > 0 ? channelId : null;
}

export function initializeOrSelectDoctor(message, socket) {
  const doctor = getActiveSender(socket, ["doctor"]);

  if (!doctor) {
    if (socket.data.oid) return sendError(socket, "doctor.connection.invalid", "This connection is not an initialized Doctor connection.");
    if (Object.hasOwn(message, "oid") || Object.hasOwn(message, "channelId")) {
      return sendError(socket, "doctor.initialize.first", "Initialize the Doctor connection before selecting a channel.");
    }
    return initializeDoctor(socket);
  }

  const channelId = validChannelId(message.channelId);
  if (!channelId) return sendError(socket, "channel.id.invalid", "Provide a positive numeric channelId.");

  const hasOid = Object.hasOwn(message, "oid");
  const oid = String(message.oid || "").trim();
  let display;

  if (hasOid) {
    if (!oid) return sendError(socket, "channel.not.authorized", "A supplied OID must identify an active Display connection.");
    display = getConnection(oid);
    if (!display || display.role !== "display" || !display.socket?.connected) {
      return sendError(socket, "channel.not.authorized", "The supplied OID does not identify an active Display connection.");
    }
    if (!addChannelToDisplay(display, channelId)) {
      return sendError(socket, "channel.already.exists", "This channelId is already assigned.");
    }
  } else {
    display = findDisplayByChannelId(channelId);
    if (!display) return sendError(socket, "channel.not.available", "The requested channelId is not available.");
  }

  const room = channelRoom(channelId);
  display.socket.join(room);
  socket.join(room);
  send(display.socket, {
    type: "display.channel.ready",
    channelId,
    doctorHuid: doctorHuidFor(socket)
  });

  doctor.channelId = channelId;
  doctor.displayOid = display.oid;
  return send(socket, {
    type: "doctor.init.result",
    connected: true,
    channelId
  });
}
