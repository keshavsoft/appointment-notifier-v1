import { displayState } from "../../state/store.js";
import { updateIdentityLabels } from "../../dom/identityLabels.js";
import { closeRegistrationModal, setChannelStatusText } from "../../dom/modalView.js";

export function handleChannelReady(message) {
  displayState.joinedChannels.add(message.channelId);
  updateIdentityLabels();

  const statusText = message.restored
    ? `Channel #${message.channelId} restored automatically`
    : `Channel #${message.channelId} · Doctor #${message.doctorHuid} paired`;
  setChannelStatusText(statusText);
  closeRegistrationModal();
}
