import { doctorState } from "../../state/store.js";
import { joinChannelWithOid } from "../../business/joinChannel.js";
import { openPairingModal } from "../../dom/modalView.js";

export function handleDoctorReady() {
  doctorState.doctorReady = true;

  if (doctorState.initialUrlOid) {
    joinChannelWithOid(doctorState.initialUrlOid);
    return;
  }

  openPairingModal();
}
