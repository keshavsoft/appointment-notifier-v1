import { unregisterConnection } from "../../registry.js";
import { notifyGlobalPresence } from "../../broadcast.js";

export function onClose(ws) {
  const removed = unregisterConnection(ws);
  if (removed) notifyGlobalPresence();
}
