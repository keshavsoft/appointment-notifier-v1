import { joinChannel as addMember } from "./registry.js";

export function joinClientToChannel(channelId, socket) {
  return addMember(channelId, socket);
}
