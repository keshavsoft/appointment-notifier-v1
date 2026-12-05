import { getActiveConnections, getOnlineCounts, getDisplay } from "./registry.js";
import { send } from "./utils/send.js";

export function broadcastGlobal(data, roles = ["display"]) {
  let delivered = 0;
  for (const record of getActiveConnections()) {
    if (roles.includes(record.role)) {
      send(record.ws, data);
      delivered += 1;
    }
  }
  return delivered;
}

export function sendToDisplay(displayId, data) {
  const display = getDisplay(displayId);
  if (!display) return false;
  send(display.ws, data);
  return true;
}

export function notifyGlobalPresence() {
  const online = getOnlineCounts();
  for (const record of getActiveConnections()) {
    send(record.ws, { type: "presence", ...online });
  }
  return online;
}
