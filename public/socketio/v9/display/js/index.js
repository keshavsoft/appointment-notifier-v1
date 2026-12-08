import initAddListeners from "./addListeners/index.js";
import { connectDisplaySocket } from "./socket/connect.js";
import { renderTokenView } from "./dom/tokenView.js";
import { unlockDisplayAudio } from "./business/audio.js";

function start() {
  initAddListeners(document.body);
  window.addEventListener("pointerdown", unlockDisplayAudio, { passive: true });
  setInterval(renderTokenView, 1000);
  renderTokenView();
  connectDisplaySocket();
}

start();
