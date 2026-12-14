import { Hono } from "hono";
import clinicsRoutes from "./v1/routes.js";

export default function (input) {
  const app = new Hono();
  app.route("/v1", clinicsRoutes(input));
  return app;
}
