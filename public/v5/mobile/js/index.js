import { getSavedOid, saveOid, getSavedTarget, saveTarget } from "./storage.js";
import { createPairMessage, createCallMessage } from "./messages.js";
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
const displayOidInput = document.getElementById("displayOidInput");
const roomInput = document.getElementById("roomInput");
const btnSaveKey = document.getElementById("btnSaveKey");
const activeNum = document.getElementById("activeNum");
const activeWords = document.getElementById("activeWords");
const activeElapsed = document.getElementById("activeElapsed");
const activeElements = { activeNum, activeWords, activeElapsed, btnRecall };

let currentDigits = "";
let oid = getSavedOid();
let target = getSavedTarget();
let socket = null;
let retryTimer = null;
let isConnected = false;
let paired = false;
let activeCall = null;
let lastSentNumber = 0;

function promptPair() {
  displayOidInput.value = target.displayOid || "";
  roomInput.value = target.roomNumber || "";
  keyModal.classList.add("active");
  displayOidInput.focus();
}
function pairDisplay() {
  const displayOid = displayOidInput.value.trim();
  const roomNumber = roomInput.value.trim();
  if (!displayOid || !roomNumber || socket?.readyState !== 1) return;
  target = { displayOid, roomNumber };
  saveTarget(target);
  paired = false;
  socket.send(createPairMessage(displayOid, roomNumber));
  keyModal.classList.remove("active");
  feedback.textContent = "డిస్‌ప్లేను జత చేస్తోంది…";
}
function connect() {
  if (socket) closeMobileWebSocket(socket);
  setPill(serverStatus, "కనెక్ట్ అవుతోంది…", false);
  const nextSocket = createMobileWebSocket(oid, {
    onOpen: () => {
      if (socket !== nextSocket) return;
      isConnected = true;
      setPill(serverStatus, "సర్వర్ కనెక్ట్ అయింది", true);
      updateView(selectedNumber, sendButton, currentDigits, isConnected && paired);
      renderActive(activeElements, activeCall, isConnected);
    },
    onClose: () => {
      if (socket !== nextSocket) return;
      isConnected = false; paired = false; socket = null;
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
        oid = data.oid; saveOid(oid);
        if (target.displayOid && target.roomNumber) nextSocket.send(createPairMessage(target.displayOid, target.roomNumber));
        else promptPair();
      } else if (data.type === "paired") {
        paired = true; target = { displayOid: data.displayOid, roomNumber: data.roomNumber }; saveTarget(target);
        updateKeyBadge(badgeKeyText, target.displayOid.slice(0, 8));
        feedback.textContent = `డిస్‌ప్లే జత చేయబడింది · గది ${target.roomNumber}`;
        updateView(selectedNumber, sendButton, currentDigits, true);
      } else if (data.type === "presence" && data.scope === "global") {
        setPill(screenStatus, "డిస్‌ప్లేలు: " + (data.display || 0), (data.display || 0) > 0);
      } else if (data.type === "state" && data.announcement?.number) {
        activeCall = data.announcement; lastSentNumber = Number(activeCall.number) || lastSentNumber;
        renderActive(activeElements, activeCall, isConnected);
      } else if (data.type === "callResult") {
        feedback.textContent = `టోకెన్ ${data.number} · గది ${data.roomNumber} కు పంపబడింది`;
      } else if (data.type === "error") {
        paired = false; feedback.textContent = data.message;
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
btnChangeKey.addEventListener("click", promptPair);
btnSaveKey.addEventListener("click", pairDisplay);
document.querySelectorAll("[data-digit]").forEach((btn) => btn.addEventListener("click", () => {
  if (currentDigits.length < 3) { currentDigits += btn.getAttribute("data-digit"); updateView(selectedNumber, sendButton, currentDigits, isConnected && paired); }
}));
keyClear.addEventListener("click", () => { currentDigits = ""; updateView(selectedNumber, sendButton, currentDigits, isConnected && paired); });
keyBack.addEventListener("click", () => { currentDigits = currentDigits.slice(0, -1); updateView(selectedNumber, sendButton, currentDigits, isConnected && paired); });
function sendNumber(number) {
  if (!number || !paired || !target.displayOid || socket?.readyState !== 1) return;
  socket.send(createCallMessage(number, target.displayOid));
  feedback.textContent = `టోకెన్ ${number} పంపబడుతోంది…`;
}
sendButton.addEventListener("click", () => {
  if (!currentDigits) return;
  const number = currentDigits; lastSentNumber = Number(number) || lastSentNumber;
  sendNumber(number); currentDigits = ""; updateView(selectedNumber, sendButton, currentDigits, isConnected && paired);
});
btnRecall.addEventListener("click", () => { if (activeCall?.number) sendNumber(activeCall.number); });
btnQuickNext.addEventListener("click", () => {
  const next = activeCall?.number ? Number(activeCall.number) + 1 : (lastSentNumber || 0) + 1;
  currentDigits = String(next); updateView(selectedNumber, sendButton, currentDigits, isConnected && paired);
});
setInterval(() => { if (activeCall?.sentAt) activeElapsed.textContent = formatElapsed(activeCall.sentAt); }, 1000);
updateKeyBadge(badgeKeyText, target.displayOid ? target.displayOid.slice(0, 8) : "--");
connect();
