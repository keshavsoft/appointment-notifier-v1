import initAddListeners from "./addListeners/index.js";
import { connectDoctorSocket } from "./socket/connect.js";
import { updateBadgeView } from "./dom/badgeView.js";
import { renderDialerView } from "./dom/dialerView.js";
import { renderActiveCard, refreshActiveElapsed } from "./dom/activeCardView.js";

function start() {
  initAddListeners(document.body);
  updateBadgeView();
  renderDialerView();
  renderActiveCard();
  setInterval(refreshActiveElapsed, 1000);
  connectDoctorSocket();
}

start();
