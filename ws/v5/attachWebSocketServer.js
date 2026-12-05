import { WebSocketServer } from "ws";
import { handleConnection } from "./handleConnection.js";
import { startHeartbeat } from "./heartbeat.js";

export function attachWebSocketServer(server, { path = "/ws-lab-socket" } = {}) {
  const wss = new WebSocketServer({ noServer: true, perMessageDeflate: false });

  server.on("upgrade", (req, socket, head) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname !== path) return;
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws, req));
  });

  wss.on("connection", (ws, req) => handleConnection(ws, req));
  startHeartbeat(wss);
  return wss;
}
