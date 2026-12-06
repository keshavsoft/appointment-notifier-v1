import { initializeDisplay } from "../../messages/initialize.js";
import { initializeOrSelectDoctor } from "../../messages/doctorInit.js";
import { transmitChannelMessage } from "../../messages/channelMessage.js";
import { getActiveSender } from "../../registry.js";
import { sendError } from "../../utils/send.js";

export function onMessage(message, socket) {
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return sendError(socket, "message.invalid.shape", "Message must be a JSON object.");
  }

  switch (message.type) {
    case "display.init":
      return initializeDisplay(socket);
    case "doctor.init":
      return initializeOrSelectDoctor(message, socket);
    case "channel.message":
      return transmitChannelMessage(message, socket);
    default:
      if (!getActiveSender(socket)) {
        return sendError(socket, "connection.init.required", "Initialize this connection before sending other messages.");
      }
      return sendError(socket, "message.type.unknown", `Unknown message type: ${String(message.type || "(missing)")}`);
  }
}
