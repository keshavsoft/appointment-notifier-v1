export const channels = new Map();
let nextChannelId = 1;

export function createChannel(display) {
  const channelId = nextChannelId++;
  const channel = { channelId, display, members: new Set([display.socket]) };
  channels.set(channelId, channel);
  display.channelIds.push(channelId);
  display.socket.join(`channel:${channelId}`);
  return channel;
}

export function joinChannel(channelId, socket) {
  const channel = channels.get(Number(channelId));
  if (!channel) return null;
  channel.members.add(socket);
  socket.join(`channel:${channel.channelId}`);
  return channel;
}

export function getChannel(channelId) {
  return channels.get(Number(channelId)) || null;
}

export function removeFromChannels(socket) {
  for (const [channelId, channel] of channels) {
    channel.members.delete(socket);
    if (channel.members.size === 0) channels.delete(channelId);
  }
}

export function getChannelSummaries() {
  return [...channels.values()].map(({ channelId, members }) => ({
    channelId,
    members: members.size
  }));
}

export function resetChannels() {
  channels.clear();
  nextChannelId = 1;
}
