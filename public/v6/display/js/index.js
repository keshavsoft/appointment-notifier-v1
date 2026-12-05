import { updateDisplayView, updateConnectionStatus, updateVoiceButton } from "./dom.js";
import { createAudioContext, resumeAudioContext, playAnnouncementAudio } from "./audio.js";
import { createWebSocket, closeWebSocket } from "./websocket.js";

const tokenNum = document.getElementById("tokenNum");
const tokenSpell = document.getElementById("tokenSpell");
const elapsedTime = document.getElementById("elapsedTime");
const connStatusText = document.getElementById("connStatusText");
const voiceToggle = document.getElementById("voiceToggle");
const badgeKeyText = document.getElementById("badgeKeyText");
const metaDisplayVal = document.getElementById("metaDisplayVal");
const keyModal = document.getElementById("keyModal");
const qrCode = document.getElementById("qrCode");
const qrFallback = document.getElementById("qrFallback");
const registrationDisplayId = document.getElementById("registrationDisplayId");
const connectionNumberText = document.getElementById("connectionNumberText");
const btnCloseRegistration = document.getElementById("btnCloseRegistration");

let oid = "";
let displayId = "";
let connectionNumber = null;
let activeCall = null;
let voiceEnabled = true;
let activeSocket = null;
let audioCtx = null;
const audioCache = {};

function showRegistration() {
  if (!oid || !displayId) return;
  const doctorUrl = new URL("/v6/dr/", location.origin);
  doctorUrl.searchParams.set("oid", oid);
  doctorUrl.searchParams.set("displayId", displayId);

  badgeKeyText.textContent = displayId;
  metaDisplayVal.textContent = displayId;
  registrationDisplayId.textContent = displayId;
  connectionNumberText.textContent = String(connectionNumber ?? "--");
  qrFallback.textContent = "QR కోడ్ కనిపించకపోతే ఇంటర్నెట్ కనెక్షన్ తనిఖీ చేసి పేజీని మళ్లీ లోడ్ చేయండి.";
  qrCode.replaceChildren();

  if (window.QRCode) {
    new window.QRCode(qrCode, {
      text: doctorUrl.href,
      width: 210,
      height: 210,
      colorDark: "#07131d",
      colorLight: "#ffffff",
      correctLevel: window.QRCode.CorrectLevel.M
    });
  } else {
    qrCode.textContent = "QR library could not load. Use the URL below.";
  }
  keyModal.classList.add("active");
}

function connect() {
  closeWebSocket(activeSocket);
  const socket = createWebSocket({
    onOpen: () => {
      if (activeSocket === socket) updateConnectionStatus(connStatusText, "సర్వర్‌కు కనెక్ట్ అయింది");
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
        displayId = data.displayId;
        connectionNumber = data.connectionNumber;
        activeCall = null;
        showRegistration();
      } else if (data.type === "state") {
        activeCall = data.announcement;
        updateDisplayView(tokenNum, tokenSpell, elapsedTime, activeCall);
        if (activeCall?.number && voiceEnabled) {
          playAnnouncementAudio(audioCtx, audioCache, activeCall.number);
        }
      }
    }
  });
  activeSocket = socket;
}

btnCloseRegistration.addEventListener("click", () => keyModal.classList.remove("active"));
badgeKeyText.closest("button")?.addEventListener("click", showRegistration);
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
connect();
