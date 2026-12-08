import initAddListeners from "./addListeners/index.js";
import { connectDisplaySocket } from "./socket/connect.js";
import { renderTokenView } from "./dom/tokenView.js";

function start() {
  initAddListeners(document.body);
  setInterval(renderTokenView, 1000);
  renderTokenView();
  connectDisplaySocket();
}

start();
