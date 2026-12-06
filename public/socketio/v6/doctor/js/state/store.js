export const STORAGE_OID_KEY = "carecall.socketio.v6.lastOid";

const params = new URLSearchParams(location.search);
const initialUrlOid = String(params.get("oid") || "").trim();

export const doctorState = {
  socket: null,
  doctorReady: false,
  initialUrlOid,
  targetOid: initialUrlOid || sessionStorage.getItem(STORAGE_OID_KEY) || "",
  channelId: null,
  displayHuid: null,
  currentDigits: "",
  lastSentNumber: 0,
  pendingSentNumber: "",
  activeCall: null
};

export function resetDoctorSession() {
  doctorState.doctorReady = false;
  doctorState.channelId = null;
  doctorState.displayHuid = null;
}
