import { getSavedDisplayId, saveDisplayId } from "./storage.js";
import { createSelectDisplayMessage, createCallMessage } from "./messages.js";
import { setPill, formatElapsed, renderActive, updateView, updateKeyBadge } from "./dom.js";
import { createMobileWebSocket, closeMobileWebSocket } from "./websocket.js";

const selectedNumber = document.getElementById("selectedNumber");
const sendButton = document.getElementById("sendCall");
const feedback = document.getElementById("feedback");
const serverStatus = document.getElementById("serverStatus");
const screenStatus = document.getElementById("screenStatus");
const keyClear = document.getElementById("keyClear");
const keyBack = document.getElementById("keyBack");
const btnQuickNext = document.getElementById("btnQuickNext");
const btnRecall = document.getElementById("btnRecall");
const badgeKeyText = document.getElementById("badgeKeyText");
const btnChangeKey = document.getElementById("btnChangeKey");
const keyModal = document.getElementById("keyModal");
const displayIdInput = document.getElementById("displayIdInput");
const btnSaveKey = document.getElementById("btnSaveKey");
const activeNum = document.getElementById("activeNum");
const activeWords = document.getElementById("activeWords");
const activeElapsed = document.getElementById("activeElapsed");
const activeElements = { activeNum, activeWords, activeElapsed, btnRecall };

let currentDigits = "";
let targetDisplayId = getSavedDisplayId();
let socket = null;
let retryTimer = null;
let isConnected = false;
let selected = false;
let activeCall = null;
let lastSentNumber = 0;

function promptDisplay() {
  displayIdInput.value = targetDisplayId;
  keyModal.classList.add("active");
  displayIdInput.focus();
}
function selectDisplay() {
  const displayId = displayIdInput.value.trim();
  if (!displayId || socket?.readyState !== 1) return;
  targetDisplayId = displayId;
  saveDisplayId(displayId);
  selected = false;
  socket.send(createSelectDisplayMessage(displayId));
  keyModal.classList.remove("active");
  feedback.textContent = "డిస్‌ప్లేను ధృవీకరిస్తోంది…";
}
function updateTargetBadge() {
  updateKeyBadge(badgeKeyText, targetDisplayId || "ఎంచుకోలేదు");
}
function connect() {
  if (socket) closeMobileWebSocket(socket);
  setPill(serverStatus, "కనెక్ట్ అవుతోంది…", false);
  const nextSocket = createMobileWebSocket({
    onOpen: () => {
      if (socket !== nextSocket) return;
      isConnected = true;
      setPill(serverStatus, "సర్వర్ కనెక్ట్ అయింది", true);
      updateView(selectedNumber, sendButton, currentDigits, isConnected && selected);
      renderActive(activeElements, activeCall, isConnected);
    },
    onClose: () => {
      if (socket !== nextSocket) return;
      isConnected = false;
      selected = false;
      socket = null;
      setPill(serverStatus, "డిస్‌కనెక్ట్ అయింది", false);
      updateView(selectedNumber, sendButton, currentDigits, false);
      renderActive(activeElements, activeCall, false);
      scheduleRetry();
    },
    onError: () => setPill(serverStatus, "కనెక్షన్ సమస్య", false),
    onMessage: (event) => {
      if (socket !== nextSocket) return;
      let data; try { data = JSON.parse(event.data); } catch { return; }
      if (data.type === "connected") {
        if (targetDisplayId) nextSocket.send(createSelectDisplayMessage(targetDisplayId));
        else promptDisplay();
      } else if (data.type === "displaySelected") {
        selected = true;
        targetDisplayId = data.displayId;
        saveDisplayId(targetDisplayId);
        updateTargetBadge();
        feedback.textContent = `డిస్‌ప్లే ${targetDisplayId} ఎంచుకోబడింది`;
        updateView(selectedNumber, sendButton, currentDigits, true);
      } else if (data.type === "presence") {
        setPill(screenStatus, "డిస్‌ప్లేలు: " + (data.display || 0), (data.display || 0) > 0);
      } else if (data.type === "state" && data.announcement?.number) {
        activeCall = data.announcement;
        lastSentNumber = Number(activeCall.number) || lastSentNumber;
        renderActive(activeElements, activeCall, isConnected);
      } else if (data.type === "callResult") {
        feedback.textContent = `టోకెన్ ${data.number} · ${data.displayId} కు పంపబడింది`;
      } else if (data.type === "error") {
        selected = false;
        feedback.textContent = data.message;
        updateView(selectedNumber, sendButton, currentDigits, false);
      }
    }
  });
  socket = nextSocket;
}
function scheduleRetry() {
  if (retryTimer) return;
  retryTimer = setTimeout(() => { retryTimer = null; connect(); }, 2000);
}
function sendNumber(number) {
  if (!number || !selected || !targetDisplayId || socket?.readyState !== 1) return;
  socket.send(createCallMessage(number, targetDisplayId));
  feedback.textContent = `టోకెన్ ${number} పంపబడుతోంది…`;
}
btnChangeKey.addEventListener("click", promptDisplay);
btnSaveKey.addEventListener("click", selectDisplay);
document.querySelectorAll("[data-digit]").forEach((btn) => btn.addEventListener("click", () => {
  if (currentDigits.length < 3) {
    currentDigits += btn.getAttribute("data-digit");
    updateView(selectedNumber, sendButton, currentDigits, isConnected && selected);
  }
}));
keyClear.addEventListener("click", () => {
  currentDigits = "";
  updateView(selectedNumber, sendButton, currentDigits, isConnected && selected);
});
keyBack.addEventListener("click", () => {
  currentDigits = currentDigits.slice(0, -1);
  updateView(selectedNumber, sendButton, currentDigits, isConnected && selected);
});
sendButton.addEventListener("click", () => {
  if (!currentDigits) return;
  const number = currentDigits;
  lastSentNumber = Number(number) || lastSentNumber;
  sendNumber(number);
  currentDigits = "";
  updateView(selectedNumber, sendButton, currentDigits, isConnected && selected);
});
btnRecall.addEventListener("click", () => { if (activeCall?.number) sendNumber(activeCall.number); });
btnQuickNext.addEventListener("click", () => {
  const next = activeCall?.number ? Number(activeCall.number) + 1 : (lastSentNumber || 0) + 1;
  currentDigits = String(next);
  updateView(selectedNumber, sendButton, currentDigits, isConnected && selected);
});
setInterval(() => { if (activeCall?.sentAt) activeElapsed.textContent = formatElapsed(activeCall.sentAt); }, 1000);
updateTargetBadge();
connect();
