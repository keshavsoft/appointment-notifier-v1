import { serve } from "@hono/node-server";
import { createHttpApp } from "./http/v1/index.js";
import { attachSocketIoServer } from "./ws/socketio/v2/attachSocketIoServer.js";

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

attachSocketIoServer(httpServer);

httpServer.on("listening", () => {
  console.log(`CareCall server listening on http://0.0.0.0:${PORT}`);
});
