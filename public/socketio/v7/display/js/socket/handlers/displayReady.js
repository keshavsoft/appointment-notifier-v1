import { displayState } from "../../state/store.js";
import { saveDisplayUuid } from "../../storage/uuidStorage.js";
import { renderTokenView } from "../../dom/tokenView.js";
import { updateIdentityLabels } from "../../dom/identityLabels.js";
import {
  populateRegistrationModal,
  openRegistrationModal,
  setChannelStatusText
} from "../../dom/modalView.js";

export function handleDisplayReady(message) {
  displayState.oid = message.oid;
  displayState.huid = message.huid;
  displayState.joinedChannels.clear();
  displayState.activeCall = null;

  saveDisplayUuid(message.oid);
  updateIdentityLabels();
  renderTokenView();

  if (message.channelId) {
    setChannelStatusText(`Channel #${message.channelId} restored from server`);
    populateRegistrationModal();
    return;
  }

  setChannelStatusText("Waiting for Doctor to join channel…");
  openRegistrationModal();
}
