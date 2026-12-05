import { WebSocketServer } from "ws";
import { handleConnection } from "./handleConnection.js";
import { startHeartbeat } from "./heartbeat.js";

export function attachWebSocketServer(server) {
  const wss = new WebSocketServer({ noServer: true, perMessageDeflate: false });

  server.on("upgrade", (req, socket, head) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname !== "/ws") {
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws, req));
  });

  wss.on("connection", (ws, req) => handleConnection(ws, req));
  startHeartbeat(wss);
  return wss;
}
