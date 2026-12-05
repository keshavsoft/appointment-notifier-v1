import { getSavedOid, saveOid } from "./storage.js";
import { updateDisplayView, updateConnectionStatus, updateVoiceButton } from "./dom.js";
import { createAudioContext, resumeAudioContext, playAnnouncementAudio } from "./audio.js";
import { createWebSocket, closeWebSocket } from "./websocket.js";

const tokenNum = document.getElementById("tokenNum");
const tokenSpell = document.getElementById("tokenSpell");
const elapsedTime = document.getElementById("elapsedTime");
const connStatusText = document.getElementById("connStatusText");
const voiceToggle = document.getElementById("voiceToggle");
const badgeKeyText = document.getElementById("badgeKeyText");
const metaRoomVal = document.getElementById("metaRoomVal");
const btnChangeKey = document.getElementById("btnChangeKey");
const keyModal = document.getElementById("keyModal");

let oid = getSavedOid();
let activeCall = null;
let roomNumber = "";
let voiceEnabled = true;
let activeSocket = null;
let audioCtx = null;
const audioCache = {};

function updateIdentity() {
  badgeKeyText.textContent = oid || "కనెక్ట్ అవుతోంది";
  badgeKeyText.title = oid;
  metaRoomVal.textContent = roomNumber ? `గది: ${roomNumber}` : "గది కేటాయించబడలేదు";
}

function connect() {
  closeWebSocket(activeSocket);
  const socket = createWebSocket(oid, {
    onOpen: () => {
      if (activeSocket !== socket) return;
      updateConnectionStatus(connStatusText, "డిస్‌ప్లే సర్వర్‌కు కనెక్ట్ అయింది");
    },
    onClose: () => {
      if (activeSocket !== socket) return;
      updateConnectionStatus(connStatusText, "డిస్‌కనెక్ట్ అయింది");
      setTimeout(() => { if (activeSocket === socket) connect(); }, 2000);
    },
    onError: () => updateConnectionStatus(connStatusText, "కనెక్షన్ సమస్య"),
    onMessage: (event) => {
      if (activeSocket !== socket) return;
      let data;
      try { data = JSON.parse(event.data); } catch { return; }
      if (data.type === "connected") {
        oid = data.oid;
        saveOid(oid);
        roomNumber = data.roomNumber || "";
        activeCall = data.announcement || null;
        updateIdentity();
        updateDisplayView(tokenNum, tokenSpell, elapsedTime, activeCall);
      }
      if (data.type === "paired") {
        roomNumber = data.roomNumber || "";
        activeCall = data.announcement || activeCall;
        updateIdentity();
      }
      if (data.type === "state") {
        activeCall = data.announcement;
        roomNumber = data.roomNumber || roomNumber;
        updateIdentity();
        updateDisplayView(tokenNum, tokenSpell, elapsedTime, activeCall);
        if (data.cause === "call" && activeCall?.number && voiceEnabled) {
          playAnnouncementAudio(audioCtx, audioCache, activeCall.number);
        }
      }
    }
  });
  activeSocket = socket;
}

// The display no longer chooses a room. A doctor pairs this display by its OID.
btnChangeKey?.addEventListener("click", () => {
  if (keyModal) keyModal.classList.remove("active");
});
voiceToggle.addEventListener("click", () => {
  voiceEnabled = !voiceEnabled;
  updateVoiceButton(voiceToggle, voiceEnabled);
  if (!audioCtx) audioCtx = createAudioContext();
  resumeAudioContext(audioCtx);
});
window.addEventListener("click", () => {
  if (!audioCtx) audioCtx = createAudioContext();
  resumeAudioContext(audioCtx);
}, { passive: true });
setInterval(() => updateDisplayView(tokenNum, tokenSpell, elapsedTime, activeCall), 1000);
updateIdentity();
connect();
