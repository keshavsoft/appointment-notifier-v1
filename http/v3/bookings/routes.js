import { Hono } from "hono";

import v1Routes from "./v1/routes.js";
import v2Routes from "./v2/end-points.js";
import v3Routes from "./v3/end-points.js";
import v4Routes from "./v4/end-points.js";

const app = new Hono();

const input = {
    dataRoot: "./data"
};

app.route("/v1", v1Routes);
app.route("/v2", v2Routes);
app.route("/v3", v3Routes(input));
app.route("/v4", v4Routes(input));

export default app;