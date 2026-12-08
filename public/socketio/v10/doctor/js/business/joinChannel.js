import { doctorState } from "../state/store.js";
import { parseJoinInput } from "./parseJoinInput.js";
import { emitSocketMessage } from "../socket/emit.js";
import { setPairedStatus } from "../dom/statusPills.js";
import { updateBadgeView } from "../dom/badgeView.js";
import { renderDialerView, setFeedbackMessage } from "../dom/dialerView.js";
import { renderActiveCard } from "../dom/activeCardView.js";
import { setModalError } from "../dom/modalView.js";

export function joinChannelWithOid(rawInput) {
  const cleanOid = parseJoinInput(rawInput);
  if (!cleanOid) {
    setModalError("సరైన Display UUID లేదా URL / JSON ఇవ్వండి.");
    return false;
  }

  if (!doctorState.socket?.connected || !doctorState.doctorReady) {
    setModalError("సర్వర్ కనెక్షన్ కోసం వేచి ఉండండి…");
    return false;
  }

  doctorState.targetOid = cleanOid;
  doctorState.channelId = null;
  doctorState.displayHuid = null;

  setModalError("");
  updateBadgeView();
  setPairedStatus("ఛానల్ కలుస్తోంది…", null);
  setFeedbackMessage("డిస్‌ప్లే ఛానల్‌తో జత చేస్తోంది…");
  renderDialerView();
  renderActiveCard();

  return emitSocketMessage({ type: "doctor.channel.join", oid: cleanOid });
}
