import http from "node:http";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import sirv from "sirv";

if (fs.existsSync(".env")) {
  process.loadEnvFile();
}
// Keep the existing product WebSocket server intact; the lab gets its own isolated endpoint.
import { attachWebSocketServer as attachV4 } from "./ws/v4/attachWebSocketServer.js";
import { attachWebSocketServer as attachV5Lab } from "./ws/v5/attachWebSocketServer.js";

const PORT = Number(process.env.PORT) || 3001;
const publicDir = fileURLToPath(new URL("./public/", import.meta.url));

const serveStatic = sirv(publicDir, {
  dev: true,
  extensions: ["html"],
  setHeaders(res) {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
  }
});

const server = http.createServer((req, res) => {
  const host = req.headers.host || "127.0.0.1";
  const proto = req.headers["x-forwarded-proto"] || "http";
  let path = "/";
  try {
    path = new URL(req.url, `${proto}://${host}`).pathname;
  } catch {
    path = req.url || "/";
  }

  // Clean, declarative route mapping
  if (path === "/v1" || path === "/v1/") req.url = "/v1/index.html";
  else if (path === "/v2" || path === "/v2/") req.url = "/v2/index.html";
  else if (path === "/v3" || path === "/v3/") req.url = "/v3/index.html";
  else if (path === "/v3/dr" || path === "/v3/dr/") req.url = "/v3/dr/index.html";
  else if (path === "/v3/display" || path === "/v3/display/") req.url = "/v3/display/index.html";
  else if (path === "/v4" || path === "/v4/") req.url = "/v4/index.html";
  else if (path === "/v4/dr" || path === "/v4/dr/") req.url = "/v4/dr/index.html";
  else if (path === "/v4/display" || path === "/v4/display/") req.url = "/v4/display/index.html";
  else if (path === "/v4/mobile" || path === "/v4/mobile/") req.url = "/v4/mobile/index.html";
  else if (path === "/v5" || path === "/v5/") req.url = "/v5/index.html";
  else if (path === "/v5/dr" || path === "/v5/dr/") req.url = "/v5/dr/index.html";
  else if (path === "/v5/display" || path === "/v5/display/") req.url = "/v5/display/index.html";
  else if (path === "/v5/mobile" || path === "/v5/mobile/") req.url = "/v5/mobile/index.html";
  else if (path === "/v6" || path === "/v6/") req.url = "/v6/index.html";
  else if (path === "/v6/dr" || path === "/v6/dr/") req.url = "/v6/dr/index.html";
  else if (path === "/v6/display" || path === "/v6/display/") req.url = "/v6/display/index.html";
  else if (path === "/v6/mobile" || path === "/v6/mobile/") req.url = "/v6/mobile/index.html";
  else if (path === "/ws-lab" || path === "/ws-lab/") req.url = "/ws-lab/index.html";
  else if (path === "/tv" || path === "/tv/") req.url = "/tv/index.html";
  else if (path === "/mobile" || path === "/mobile/") req.url = "/mobile/index.html";
  else if (path === "/desktop" || path === "/desktop/") req.url = "/desktop/index.html";

  serveStatic(req, res);
});

// Existing product endpoint remains /ws; the isolated test bench uses /ws-lab-socket.
// attachV4(server);
attachV5Lab(server);
server.on("upgrade", (req, socket) => {
  const url = new URL(req.url, "http://localhost");
  if (!["/ws", "/ws-lab-socket"].includes(url.pathname)) socket.destroy();
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`CareCall Server listening on http://0.0.0.0:${PORT}`);
});
