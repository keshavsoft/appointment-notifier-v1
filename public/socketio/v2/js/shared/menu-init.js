import { initializeMenu } from "./menu.js";
const page = location.pathname.endsWith("display.html") ? "display" : location.pathname.endsWith("doctor.html") ? "doctor" : "socket";
initializeMenu(page);
