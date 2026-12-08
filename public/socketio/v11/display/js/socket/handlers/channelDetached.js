import { displayState } from "../../state/store.js";
import { updateIdentityLabels } from "../../dom/identityLabels.js";
import { renderTokenView } from "../../dom/tokenView.js";
import { setChannelStatusText, setDetachButtonEnabled } from "../../dom/modalView.js";

export function handleChannelDetached() {
  displayState.joinedChannels.clear();
  displayState.activeCall = null;
  updateIdentityLabels();
  renderTokenView();
  setDetachButtonEnabled(false);
  setChannelStatusText("Detached from channel. Ready to pair or switch.");
}
