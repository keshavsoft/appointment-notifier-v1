import { serve } from "@hono/node-server";
import { createHttpApp } from "./http/v2/index.js";
import { attachSocketIoServer as attachSocketIoV4 } from "./ws/socketio/v4/attachSocketIoServer.js";
import { attachSocketIoServer as attachSocketIoV6 } from "./ws/socketio/v6/attachSocketIoServer.js";

if (process.env.NODE_ENV !== "production" && typeof process.loadEnvFile === "function") {
  try { process.loadEnvFile(); } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

const PORT = Number(process.env.PORT) || 3001;
const httpServer = serve({
  fetch: createHttpApp().fetch,
  port: PORT,
  hostname: "0.0.0.0"
});

// Existing clients stay on V4. V12 uses the isolated V6 Socket.IO path.
attachSocketIoV4(httpServer);
attachSocketIoV6(httpServer, { path: "/socket.io/v6" });

httpServer.on("listening", () => {
  console.log(`CareCall server listening on http://0.0.0.0:${PORT}`);
  console.log("Socket.IO V4: /socket.io · Socket.IO V6: /socket.io/v6");
});
