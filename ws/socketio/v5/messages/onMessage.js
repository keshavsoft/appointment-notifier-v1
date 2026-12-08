import { initializeDisplay, initializeDoctor } from "./initialize.js";
import { doctorJoinChannel } from "./doctorJoinChannel.js";
import { handleChannelMessage } from "./channelMessage.js";
import { detachDisplayChannel, switchDisplayChannel, retireDisplay } from "./displayManage.js";
import { getActiveConnection } from "../registry.js";
import { sendError } from "../utils/send.js";

export function onMessage(message, socket, options = {}) {
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return sendError(socket, "message.shape.invalid", "Send a JSON object.");
  }

  switch (message.type) {
    case "display.init":
    case "display.register":
      return initializeDisplay(socket, message, options);
    case "display.channel.detach":
      return detachDisplayChannel(socket, options);
    case "display.channel.switch":
      return switchDisplayChannel(message, socket, options);
    case "display.retire":
      return retireDisplay(socket, options);
    case "doctor.init":
      return initializeDoctor(socket, options);
    case "doctor.channel.join":
      return doctorJoinChannel(message, socket, options);
    case "channel.message":
      return handleChannelMessage(message, socket);
    default:
      if (!getActiveConnection(socket)) {
        return sendError(socket, "connection.initialize.required", "Initialize this connection first.");
      }
      return sendError(socket, "message.type.unknown", `Unknown message type: ${String(message.type || "")}`);
  }
}
