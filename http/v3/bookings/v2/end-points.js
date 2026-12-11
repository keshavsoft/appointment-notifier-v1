import { Hono } from "hono";
import listHandler from "./handlers/list.js";
import createHandler from "./handlers/create.js";
import readHandler from "./handlers/read.js";
import updateHandler from "./handlers/update.js";
import deleteHandler from "./handlers/delete.js";

const dataUrl = new URL("../../../../data/bookings.json", import.meta.url);

const routes = new Hono();

routes.get("/", listHandler(dataUrl));
routes.post("/", createHandler(dataUrl));
routes.get("/:id", readHandler(dataUrl));
routes.put("/:id", updateHandler(dataUrl));
routes.delete("/:id", deleteHandler(dataUrl));

export default routes;