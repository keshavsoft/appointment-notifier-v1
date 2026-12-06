import { unregisterConnection } from "../../registry.js";

export function onDisconnect(socket) {
  unregisterConnection(socket);
}
