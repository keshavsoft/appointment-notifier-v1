import { unregisterConnection } from "../../registry.js";
import { notifyGlobalPresence } from "../../broadcast.js";

export function onClose(ws) {
  unregisterConnection(ws);
  notifyGlobalPresence();
}
