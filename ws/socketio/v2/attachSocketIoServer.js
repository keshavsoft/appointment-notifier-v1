import { Server } from "socket.io";
import { onConnection } from "./handlers/onConnection/index.js";
import { onMessage } from "./handlers/onMessage/index.js";
import { onDisconnect } from "./handlers/onDisconnect/index.js";

export function attachSocketIoServer(httpServer, options = {}) {
  const io = new Server(httpServer, {
    path: options.path || "/socket.io",
    serveClient: true,
    ...(options.cors ? { cors: options.cors } : {})
  });

  io.on("connection", (socket) => {
    onConnection(socket);
    socket.on("message", async (message) => {
      try {
        await onMessage(message, socket);
      } catch (error) {
        socket.emit("message", {
          type: "system.error",
          code: "server.message.failed",
          message: error.message
        });
      }
    });
    socket.on("disconnect", () => onDisconnect(socket));
  });

  return io;
}
