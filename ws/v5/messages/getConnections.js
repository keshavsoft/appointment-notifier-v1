import { getConnectionSummaries, getOnlineCounts } from "../registry.js";
import { send, getActiveSender } from "../utils/send.js";

export function getConnections(_message, ws) {
  if (!getActiveSender(ws)) return;
  send(ws, {
    type: "connectionsList",
    online: getOnlineCounts(),
    connections: getConnectionSummaries()
  });
}
