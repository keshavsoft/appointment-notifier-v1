import { displayState } from "../../state/store.js";
import { renderTokenView } from "../../dom/tokenView.js";
import { openRegistrationModal, setChannelStatusText } from "../../dom/modalView.js";

export function handleDisplayReady(message) {
  displayState.oid = message.oid;
  displayState.huid = message.huid;
  displayState.joinedChannels.clear();
  displayState.activeCall = null;

  setChannelStatusText("Waiting for Doctor to join channel…");
  renderTokenView();
  openRegistrationModal();
}
