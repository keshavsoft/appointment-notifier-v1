import { findChannelMembers } from "./findChannelMembers.js";

export function transmitChannelMessage(channelId, sender, data) {
  const members = findChannelMembers(channelId);
  if (!members.has(sender)) return false;

  const numericChannelId = Number(channelId);
  const message = {
    type: "channel.message",
    channelId: numericChannelId,
    from: { role: sender.data.role, socketId: sender.id },
    data,
    sentAt: new Date().toISOString()
  };

  // Socket.IO room handles recipient selection and delivery.
  sender.to(`channel:${numericChannelId}`).emit("message", message);
  return message;
}
