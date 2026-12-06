import { displayState } from "../../state/store.js";
import { updateIdentityLabels } from "../../dom/identityLabels.js";
import { closeRegistrationModal, setChannelStatusText } from "../../dom/modalView.js";

export function handleChannelReady(message) {
  displayState.joinedChannels.add(message.channelId);
  updateIdentityLabels();
  setChannelStatusText(`Channel #${message.channelId} · Doctor #${message.doctorHuid} paired`);
  closeRegistrationModal();
}
