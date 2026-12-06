import { getActiveSender, findDisplayByChannelId } from "../registry.js";
import { send, sendError } from "../utils/send.js";

const channelRoom = (channelId) => `channel:${channelId}`;

export function transmitChannelMessage(message, socket) {
  const sender = getActiveSender(socket);
  if (!sender) return sendError(socket, "connection.init.required", "Initialize this connection before sending messages.");

  const channelId = Number(message.channelId);
  if (!Number.isSafeInteger(channelId) || channelId < 1) {
    return sendError(socket, "channel.id.invalid", "Provide a positive numeric channelId.");
  }

  const isMember = sender.role === "doctor"
    ? sender.channelId === channelId
    : sender.role === "display" && sender.channelIds.includes(channelId);

  if (!isMember || !findDisplayByChannelId(channelId)) {
    return sendError(socket, "channel.not.joined", "This connection has not joined the requested channel.");
  }

  const data = message.data;
  if (data === undefined) {
    return sendError(socket, "channel.message.data.required", "Provide a data value to transmit.");
  }

  const deliveredMessage = {
    type: "channel.message",
    channelId,
    from: { role: sender.role, huid: sender.huid },
    data,
    sentAt: new Date().toISOString()
  };

  socket.to(channelRoom(channelId)).emit("message", deliveredMessage);
  send(socket, {
    type: "channel.message.result",
    delivered: true,
    channelId,
    sentAt: deliveredMessage.sentAt
  });
}
