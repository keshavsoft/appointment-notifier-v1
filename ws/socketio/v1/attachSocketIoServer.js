import { Server } from "socket.io";
import { onConnection } from "./handlers/onConnection/index.js";
import { onMessage } from "./handlers/onMessage/index.js";
import { onDisconnect } from "./handlers/onDisconnect/index.js";

export function attachSocketIoServer(httpServer, options = {}) {
  const socketOptions = {
    path: options.path || "/socket.io",
    serveClient: true
  };
  if (options.cors) socketOptions.cors = options.cors;

  const io = new Server(httpServer, socketOptions);

  io.on("connection", (socket) => {
    onConnection(socket);
    socket.on("message", (message) => onMessage(message, socket));
    socket.on("disconnect", () => onDisconnect(socket));
  });

  return io;
}
