import { Hono } from "hono";
import v1Routes from "./v1/routes.js";
import v2Routes from "./v2/end-points.js";

const app = new Hono();

app.route("/v1", v1Routes);
app.route("/v2", v2Routes);

export default app;