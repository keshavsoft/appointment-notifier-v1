import { handleDisplayReady } from "./handlers/displayReady.js";
import { handleChannelReady } from "./handlers/channelReady.js";
import { handleChannelMessage } from "./handlers/channelMessage.js";

const messageHandlers = {
  "display.ready": handleDisplayReady,
  "display.channel.ready": handleChannelReady,
  "channel.message": handleChannelMessage
};

export function onSocketMessage(message) {
  if (!message || typeof message !== "object") return;
  const handler = messageHandlers[message.type];
  if (handler) handler(message);
}
