import { onConnect } from "./handlers/onConnect/index.js";
import { onMessage } from "./handlers/onMessage/index.js";
import { onClose } from "./handlers/onClose/index.js";

export function handleConnection(ws, req) {
  onConnect(ws, req);
  ws.on("message", (raw) => onMessage(raw, ws));
  ws.on("close", () => onClose(ws));
}
