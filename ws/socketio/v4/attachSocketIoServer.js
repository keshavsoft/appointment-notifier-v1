import { Server } from "socket.io";
import { onMessage } from "./messages/onMessage.js";
import { onDisconnect } from "./handlers/onDisconnect.js";

export function attachSocketIoServer(httpServer, options = {}) {
  const io = new Server(httpServer, {
    path: options.path || "/socket.io",
    serveClient: true,
    ...(options.cors ? { cors: options.cors } : {})
  });

  io.on("connection", (socket) => {
    socket.on("message", (message) => {
      try {
        onMessage(message, socket, options);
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
