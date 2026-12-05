import { getSavedOid, saveOid, getSavedTarget, saveTarget } from "./storage.js";
import { createCallMessage, createPairMessage } from "./messages.js";
import { updateNumberDisplay, updateSendButtonState, updateKeyBadge, updateConnectionStatus, updatePresenceStatus, updateFeedbackMessage } from "./dom.js";
import { createWebSocket, closeWebSocket } from "./websocket.js";

const dialedNumber = document.getElementById("dialedNumber");
const btnSend = document.getElementById("btnSend");
const btnClear = document.getElementById("btnClear");
const btnBack = document.getElementById("btnBack");
const btnQuickNext = document.getElementById("btnQuickNext");
const serverStatus = document.getElementById("serverStatus");
const pairedStatus = document.getElementById("pairedStatus");
const badgeKeyText = document.getElementById("badgeKeyText");
const btnChangeKey = document.getElementById("btnChangeKey");
const keyModal = document.getElementById("keyModal");
const displayOidInput = document.getElementById("displayOidInput");
const roomInput = document.getElementById("roomInput");
const btnSaveKey = document.getElementById("btnSaveKey");
const feedback = document.getElementById("feedback");

let currentDigits = "";
let oid = getSavedOid();
let target = getSavedTarget();
let activeSocket = null;
let lastSentNumber = 0;
let paired = false;

function promptPair() {
  displayOidInput.value = target.displayOid || "";
  roomInput.value = target.roomNumber || "";
  keyModal.classList.add("active");
  displayOidInput.focus();
}
function updateTargetBadge() {
  updateKeyBadge(badgeKeyText, target.displayOid ? target.displayOid.slice(0, 8) : "--");
}
function pairDisplay() {
  const displayOid = displayOidInput.value.trim();
  const roomNumber = roomInput.value.trim();
  if (!displayOid || !roomNumber || !activeSocket || activeSocket.readyState !== 1) return;
  target = { displayOid, roomNumber };
  saveTarget(target);
  paired = false;
  updateTargetBadge();
  activeSocket.send(createPairMessage(displayOid, roomNumber));
  updateFeedbackMessage(feedback, "డిస్‌ప్లేను జత చేస్తోంది…");
  keyModal.classList.remove("active");
}
function connect() {
  closeWebSocket(activeSocket);
  const socket = createWebSocket(oid, {
    onOpen: () => {
      if (activeSocket !== socket) return;
      updateConnectionStatus(serverStatus, "సర్వర్ కనెక్ట్ అయింది", true);
      updateSendButtonState(btnSend, currentDigits.length > 0, true);
    },
    onClose: () => {
      if (activeSocket !== socket) return;
      updateConnectionStatus(serverStatus, "డిస్‌కనెక్ట్ అయింది", false);
      paired = false;
      updateSendButtonState(btnSend, false, false);
      setTimeout(() => { if (activeSocket === socket) connect(); }, 2000);
    },
    onError: () => updateConnectionStatus(serverStatus, "కనెక్షన్ సమస్య", false),
    onMessage: (event) => {
      if (activeSocket !== socket) return;
      let data;
      try { data = JSON.parse(event.data); } catch { return; }
      if (data.type === "connected") {
        oid = data.oid;
        saveOid(oid);
        updateConnectionStatus(serverStatus, "సర్వర్ కనెక్ట్ అయింది", true);
        if (target.displayOid && target.roomNumber) {
          socket.send(createPairMessage(target.displayOid, target.roomNumber));
        } else {
          promptPair();
        }
      } else if (data.type === "paired") {
        paired = true;
        target = { displayOid: data.displayOid, roomNumber: data.roomNumber };
        saveTarget(target);
        updateTargetBadge();
        updatePresenceStatus(pairedStatus, 1);
        updateFeedbackMessage(feedback, `డిస్‌ప్లే జత చేయబడింది · గది ${data.roomNumber}`);
        updateSendButtonState(btnSend, currentDigits.length > 0, true);
      } else if (data.type === "presence" && data.scope === "global") {
        updatePresenceStatus(pairedStatus, data.display || 0);
      } else if (data.type === "callResult") {
        updateFeedbackMessage(feedback, `టోకెన్ ${data.number} · గది ${data.roomNumber} కు పంపబడింది`);
      } else if (data.type === "error") {
        paired = false;
        updateFeedbackMessage(feedback, data.message);
        updateSendButtonState(btnSend, false, true);
      }
    }
  });
  activeSocket = socket;
}

btnChangeKey.addEventListener("click", promptPair);
btnSaveKey.addEventListener("click", pairDisplay);
document.querySelectorAll("[data-digit]").forEach((btn) => btn.addEventListener("click", () => {
  if (currentDigits.length < 3) {
    currentDigits += btn.getAttribute("data-digit");
    updateNumberDisplay(dialedNumber, currentDigits);
    updateSendButtonState(btnSend, currentDigits.length > 0, activeSocket?.readyState === 1 && paired);
  }
}));
btnClear.addEventListener("click", () => { currentDigits = ""; updateNumberDisplay(dialedNumber, currentDigits); updateSendButtonState(btnSend, false, activeSocket?.readyState === 1 && paired); });
btnBack.addEventListener("click", () => { currentDigits = currentDigits.slice(0, -1); updateNumberDisplay(dialedNumber, currentDigits); updateSendButtonState(btnSend, currentDigits.length > 0, activeSocket?.readyState === 1 && paired); });
btnQuickNext.addEventListener("click", () => { currentDigits = String(lastSentNumber + 1 || 1); updateNumberDisplay(dialedNumber, currentDigits); updateSendButtonState(btnSend, true, activeSocket?.readyState === 1 && paired); });
btnSend.addEventListener("click", () => {
  if (!currentDigits || !paired || !target.displayOid || activeSocket?.readyState !== 1) return;
  const number = currentDigits;
  lastSentNumber = Number(number) || lastSentNumber;
  activeSocket.send(createCallMessage(number, target.displayOid));
  currentDigits = "";
  updateNumberDisplay(dialedNumber, currentDigits);
  updateSendButtonState(btnSend, false, true);
});
updateTargetBadge();
connect();
