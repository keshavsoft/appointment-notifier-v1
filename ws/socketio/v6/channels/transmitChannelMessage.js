import { findChannelMembers } from "./findChannelMembers.js";

export function transmitChannelMessage(channelId, sender, data) {
  const members = findChannelMembers(channelId);
  if (!members.has(sender)) return false;

  const message = {
    type: "channel.message",
    channelId: Number(channelId),
    from: { role: sender.data.role, socketId: sender.id },
    data,
    sentAt: new Date().toISOString()
  };

  for (const recipient of members) {
    if (recipient !== sender && recipient.connected) {
      recipient.emit("message", message);
    }
  }

  return message;
}
