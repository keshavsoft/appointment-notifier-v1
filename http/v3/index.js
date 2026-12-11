import { Hono } from "hono";
import { serveStatic } from "@hono/node-server/serve-static";
import apiRoutes from "./api/routes.js";
import apiBookings from "./bookings/routes.js";

export function createHttpApp() {
  const app = new Hono();

  app.use('/*', serveStatic({
    root: './public'
  }));

  app.route("/api", apiRoutes);
  app.route("/bookings", apiBookings);

  return app;
};