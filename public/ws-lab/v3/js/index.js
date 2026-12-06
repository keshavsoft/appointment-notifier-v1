import initSocketLines from "./socketLines/index.js";
import initDisplay from "./display/index.js";
import initDoctor from "./doctor/index.js";
import { state } from "./shared.js";

window.wsLabState = state;

async function start() {
  const [socketLines, display, doctor] = await Promise.all([
    initSocketLines(),
    initDisplay(),
    initDoctor()
  ]);
  const editors = { socketLines, display, doctor };
  window.addEventListener("ws-lab:tab-change", () => {
    Object.values(editors).forEach((group) => {
      Object.values(group).forEach((editor) => editor?.layout?.());
    });
  });

  window.addEventListener("ws-lab:connection", () => {
    const count = Object.values(state.connections).filter((record) => record?.status === "open" && record.identity).length;
    const status = document.getElementById("headerStatus");
    if (status) status.textContent = `${count} initialized connection${count === 1 ? "" : "s"}`;
  });
}

start().catch((error) => {
  console.error(error);
  const status = document.getElementById("appError");
  if (status) {
    status.hidden = false;
    status.textContent = error.message;
  }
});
