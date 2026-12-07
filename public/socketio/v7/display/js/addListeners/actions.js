import { displayState } from "../state/store.js";
import { clearSavedDisplayUuid } from "../storage/uuidStorage.js";
import { connectDisplaySocket } from "../socket/connect.js";
import { copyButtonText } from "../business/copyText.js";
import { unlockDisplayAudio } from "../business/audio.js";
import { openRegistrationModal, closeRegistrationModal } from "../dom/modalView.js";
import { updateVoiceButton } from "../dom/voiceButton.js";

export const actions = {
  openRegistrationModal() {
    openRegistrationModal();
  },

  closeRegistrationModal() {
    closeRegistrationModal();
  },

  newDisplayIdentity() {
    clearSavedDisplayUuid();
    connectDisplaySocket();
  },

  copyDoctorUrl(event, matchElement) {
    const button = matchElement || event.target.closest("#btnCopyUrl");
    copyButtonText(button, displayState.doctorInviteUrl, "URL Copied ✓");
  },

  copyOid(event, matchElement) {
    const button = matchElement || event.target.closest("#btnCopyOid");
    copyButtonText(button, displayState.oid, "OID Copied ✓");
  },

  copySetupJson(event, matchElement) {
    const button = matchElement || event.target.closest("#btnCopySetup");
    const setup = JSON.stringify({ type: "doctor.channel.join", oid: displayState.oid }, null, 2);
    copyButtonText(button, setup, "JSON Copied ✓");
  },

  toggleVoice() {
    displayState.voiceEnabled = !displayState.voiceEnabled;
    updateVoiceButton(displayState.voiceEnabled);
    unlockDisplayAudio();
  }
};

export default actions;
