import { connectClient } from "./shared/websocket.js";
import { initSocketLines } from "./socketLines/index.js";
import { initDisplay } from "./display/index.js";
import { initDoctor } from "./doctor/index.js";

function initTabs() {
  const tabs = [...document.querySelectorAll("[data-tab]")];
  tabs.forEach((tab) => tab.addEventListener("click", () => {
    tabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
      const panel = document.getElementById(`panel-${item.dataset.tab}`);
      panel.hidden = !active;
      panel.classList.toggle("active", active);
    });
  }));
}

window.addEventListener("ws-lab:connect", ({ detail }) => connectClient(detail.role));
initTabs();
initSocketLines();
initDisplay();
initDoctor();
