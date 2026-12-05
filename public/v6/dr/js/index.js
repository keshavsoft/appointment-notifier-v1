import { getSavedDisplayId, saveDisplayId } from "./storage.js";
import { createSelectDisplayMessage, createCallMessage } from "./messages.js";
import {
  updateNumberDisplay, updateSendButtonState, updateKeyBadge,
  updateConnectionStatus, updatePresenceStatus, updateFeedbackMessage
} from "./dom.js";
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
const displayIdInput = document.getElementById("displayIdInput");
const btnSaveKey = document.getElementById("btnSaveKey");
const feedback = document.getElementById("feedback");

const params = new URLSearchParams(location.search);
const qrDisplayId = params.get("displayId") || "";
let targetOid = params.get("oid") || "";
let targetDisplayId = params.get("displayId") || getSavedDisplayId();
let currentDigits = "";
let activeSocket = null;
let lastSentNumber = 0;
let selected = false;

function promptDisplay() {
  displayIdInput.value = targetDisplayId;
  keyModal.classList.add("active");
  displayIdInput.focus();
}
function updateTargetBadge() {
  updateKeyBadge(badgeKeyText, targetDisplayId || "ఎంచుకోలేదు");
}
function selectTarget() {
  const displayId = displayIdInput.value.trim();
  if (!displayId || activeSocket?.readyState !== 1) return;
  if (qrDisplayId && displayId !== qrDisplayId) targetOid = "";
  targetDisplayId = displayId;
  saveDisplayId(displayId);
  selected = false;
  activeSocket.send(createSelectDisplayMessage(targetDisplayId, targetOid));
  updateFeedbackMessage(feedback, "డిస్‌ప్లేను ధృవీకరిస్తోంది…");
  keyModal.classList.remove("active");
  updateTargetBadge();
  updateSendButtonState(btnSend, currentDigits.length > 0, false);
}
function connect() {
  closeWebSocket(activeSocket);
  const socket = createWebSocket({
    onOpen: () => {
      if (activeSocket !== socket) return;
      updateConnectionStatus(serverStatus, "సర్వర్ కనెక్ట్ అయింది", true);
      updateSendButtonState(btnSend, currentDigits.length > 0, selected);
    },
    onClose: () => {
      if (activeSocket !== socket) return;
      updateConnectionStatus(serverStatus, "డిస్‌కనెక్ట్ అయింది", false);
      selected = false;
      updateSendButtonState(btnSend, false, false);
      setTimeout(() => { if (activeSocket === socket) connect(); }, 2000);
    },
    onError: () => updateConnectionStatus(serverStatus, "కనెక్షన్ సమస్య", false),
    onMessage: (event) => {
      if (activeSocket !== socket) return;
      let data; try { data = JSON.parse(event.data); } catch { return; }
      if (data.type === "connected") {
        updateConnectionStatus(serverStatus, "సర్వర్ కనెక్ట్ అయింది", true);
        if (targetDisplayId) socket.send(createSelectDisplayMessage(targetDisplayId, targetOid));
        else promptDisplay();
      } else if (data.type === "displaySelected") {
        selected = true;
        targetDisplayId = data.displayId;
        saveDisplayId(targetDisplayId);
        updateTargetBadge();
        updatePresenceStatus(pairedStatus, 1);
        updateFeedbackMessage(feedback, `డిస్‌ప్లే ${targetDisplayId} ఎంచుకోబడింది`);
        updateSendButtonState(btnSend, currentDigits.length > 0, true);
      } else if (data.type === "presence") {
        updatePresenceStatus(pairedStatus, data.display || 0);
      } else if (data.type === "callResult") {
        updateFeedbackMessage(feedback, `టోకెన్ ${data.number} · ${data.displayId} కు పంపబడింది`);
      } else if (data.type === "error") {
        selected = false;
        updateFeedbackMessage(feedback, data.message);
        updateSendButtonState(btnSend, false, false);
      }
    }
  });
  activeSocket = socket;
}

btnChangeKey.addEventListener("click", promptDisplay);
btnSaveKey.addEventListener("click", selectTarget);
document.querySelectorAll("[data-digit]").forEach((btn) => btn.addEventListener("click", () => {
  if (currentDigits.length < 3) {
    currentDigits += btn.getAttribute("data-digit");
    updateNumberDisplay(dialedNumber, currentDigits);
    updateSendButtonState(btnSend, currentDigits.length > 0, activeSocket?.readyState === 1 && selected);
  }
}));
btnClear.addEventListener("click", () => {
  currentDigits = "";
  updateNumberDisplay(dialedNumber, currentDigits);
  updateSendButtonState(btnSend, false, activeSocket?.readyState === 1 && selected);
});
btnBack.addEventListener("click", () => {
  currentDigits = currentDigits.slice(0, -1);
  updateNumberDisplay(dialedNumber, currentDigits);
  updateSendButtonState(btnSend, currentDigits.length > 0, activeSocket?.readyState === 1 && selected);
});
btnQuickNext.addEventListener("click", () => {
  currentDigits = String(lastSentNumber + 1 || 1);
  updateNumberDisplay(dialedNumber, currentDigits);
  updateSendButtonState(btnSend, true, activeSocket?.readyState === 1 && selected);
});
btnSend.addEventListener("click", () => {
  if (!currentDigits || !selected || activeSocket?.readyState !== 1) return;
  const number = currentDigits;
  lastSentNumber = Number(number) || lastSentNumber;
  activeSocket.send(createCallMessage(number, targetDisplayId));
  currentDigits = "";
  updateNumberDisplay(dialedNumber, currentDigits);
  updateSendButtonState(btnSend, false, true);
});
updateTargetBadge();
connect();
