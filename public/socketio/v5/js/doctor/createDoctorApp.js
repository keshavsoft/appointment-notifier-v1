import { createChannelSocket, closeChannelSocket, emitMessage } from "../shared/socketioClient.js";
import { parseJoinInput } from "../shared/parseJoinInput.js";
import { numberToTeluguWords } from "../shared/teluguWords.js";

const STORAGE_OID_KEY = "carecall.socketio.v5.lastOid";

function setPill(pill, text, state) {
  if (!pill) return;
  pill.classList.remove("connected", "offline");
  if (state === true) pill.classList.add("connected");
  if (state === false) pill.classList.add("offline");
  const textNode = pill.lastChild;
  if (textNode) textNode.textContent = text;
}

function formatElapsed(sentAt) {
  if (!sentAt) return "వేచి ఉంది…";
  const sec = Math.max(0, Math.floor((Date.now() - sentAt) / 1000));
  if (sec < 60) return `${sec}సె క్రితం`;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}ని ${rem > 0 ? `${rem}సె ` : ""}క్రితం`;
}

export function startDoctorApp() {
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
  const modalError = document.getElementById("modalError");
  const btnSaveKey = document.getElementById("btnSaveKey");
  const btnCloseModal = document.getElementById("btnCloseModal");
  const feedback = document.getElementById("feedback");

  const activeNum = document.getElementById("activeNum");
  const activeWords = document.getElementById("activeWords");
  const activeElapsed = document.getElementById("activeElapsed");
  const btnRecall = document.getElementById("btnRecall");

  const params = new URLSearchParams(location.search);
  const initialUrlOid = String(params.get("oid") || "").trim();

  let targetOid = initialUrlOid || sessionStorage.getItem(STORAGE_OID_KEY) || "";
  let channelId = null;
  let displayHuid = null;
  let doctorReady = false;
  let currentDigits = "";
  let lastSentNumber = 0;
  let pendingSentNumber = "";
  let activeCall = null;
  let activeSocket = null;

  function renderActiveCard() {
    if (!activeNum || !activeWords || !activeElapsed || !btnRecall) return;
    if (!activeCall?.number) {
      activeNum.textContent = "--";
      activeWords.textContent = "కాల్ కోసం వేచి ఉంది";
      activeElapsed.textContent = "వేచి ఉంది…";
      btnRecall.disabled = true;
      return;
    }
    activeNum.textContent = activeCall.number;
    const n = Number(activeCall.number);
    activeWords.textContent = isFinite(n) && n >= 0 ? numberToTeluguWords(n) : "";
    activeElapsed.textContent = formatElapsed(activeCall.sentAt);
    btnRecall.disabled = !(activeSocket?.connected && channelId);
  }

  function updateDialerView() {
    dialedNumber.textContent = currentDigits || "—";
    btnSend.disabled = !(currentDigits.length > 0 && activeSocket?.connected && Boolean(channelId));
    renderActiveCard();
  }

  function updateBadge() {
    if (channelId && displayHuid) {
      badgeKeyText.textContent = `#${displayHuid} · Ch ${channelId}`;
    } else {
      badgeKeyText.textContent = "ఎంచుకోలేదు";
    }
  }

  function promptDisplay(errorText = "") {
    displayIdInput.value = targetOid;
    modalError.textContent = errorText;
    keyModal.classList.add("active");
    displayIdInput.focus();
  }

  function joinChannelWithOid(oid) {
    const cleanOid = parseJoinInput(oid);
    if (!cleanOid) {
      modalError.textContent = "సరైన Display OID లేదా Setup JSON ఇవ్వండి.";
      return false;
    }
    if (!activeSocket?.connected || !doctorReady) {
      modalError.textContent = "సర్వర్ కనెక్షన్ కోసం వేచి ఉండండి…";
      return false;
    }

    targetOid = cleanOid;
    channelId = null;
    displayHuid = null;
    modalError.textContent = "";
    updateBadge();
    setPill(pairedStatus, "ఛానల్ కలుస్తోంది…", null);
    feedback.textContent = "డిస్‌ప్లే ఛానల్‌తో జత చేస్తోంది…";
    updateDialerView();
    emitMessage(activeSocket, { type: "doctor.channel.join", oid: cleanOid });
    return true;
  }

  function sendTokenNumber(number) {
    if (!number || !channelId || !activeSocket?.connected) return;
    const sentAt = Date.now();
    pendingSentNumber = String(number);
    lastSentNumber = Number(number) || lastSentNumber;
    activeCall = { number: String(number), sentAt };
    emitMessage(activeSocket, {
      type: "channel.message",
      channelId,
      data: { type: "token.call", number: String(number), sentAt }
    });
    feedback.textContent = `టోకెన్ ${number} పంపబడుతోంది…`;
    renderActiveCard();
  }

  function connect() {
    closeChannelSocket(activeSocket);
    doctorReady = false;
    channelId = null;
    displayHuid = null;
    setPill(serverStatus, "కనెక్ట్ అవుతోంది…", null);
    setPill(pairedStatus, "ఛానల్ జత కాలేదు", null);
    updateBadge();
    updateDialerView();

    const socket = createChannelSocket({
      onConnect: () => {
        if (activeSocket !== socket) return;
        setPill(serverStatus, "సర్వర్ కనెక్ట్ అయింది", true);
        emitMessage(socket, { type: "doctor.init" });
      },
      onDisconnect: () => {
        if (activeSocket !== socket) return;
        doctorReady = false;
        channelId = null;
        displayHuid = null;
        setPill(serverStatus, "డిస్‌కనెక్ట్ అయింది", false);
        setPill(pairedStatus, "ఛానల్ జత కాలేదు", false);
        updateBadge();
        updateDialerView();
      },
      onError: () => {
        if (activeSocket !== socket) return;
        setPill(serverStatus, "కనెక్షన్ సమస్య", false);
      },
      onMessage: (message) => {
        if (activeSocket !== socket || !message) return;

        if (message.type === "doctor.ready") {
          doctorReady = true;
          if (initialUrlOid) {
            joinChannelWithOid(initialUrlOid);
          } else {
            promptDisplay();
          }
          return;
        }

        if (message.type === "doctor.channel.ready") {
          channelId = message.channelId;
          displayHuid = message.displayHuid;
          sessionStorage.setItem(STORAGE_OID_KEY, targetOid);
          keyModal.classList.remove("active");
          modalError.textContent = "";
          updateBadge();
          setPill(pairedStatus, `ఛానల్ #${channelId} · Display #${displayHuid}`, true);
          feedback.textContent = `Display #${displayHuid} · ఛానల్ ${channelId} జత చేయబడింది`;
          updateDialerView();
          return;
        }

        if (message.type === "channel.message.result") {
          const sentLabel = pendingSentNumber || activeCall?.number || "";
          feedback.textContent = `టోకెన్ ${sentLabel} · ఛానల్ ${message.channelId} కు పంపబడింది`;
          return;
        }

        if (message.type === "system.error") {
          feedback.textContent = message.message;
          if (message.code === "display.not.available" || message.code === "channel.join.required") {
            channelId = null;
            displayHuid = null;
            setPill(pairedStatus, "ఛానల్ జత కాలేదు", false);
            updateBadge();
            updateDialerView();
            promptDisplay(message.message);
          } else {
            modalError.textContent = message.message;
          }
        }
      }
    });

    activeSocket = socket;
  }

  btnChangeKey.addEventListener("click", () => promptDisplay());
  btnCloseModal.addEventListener("click", () => keyModal.classList.remove("active"));
  btnSaveKey.addEventListener("click", () => joinChannelWithOid(displayIdInput.value));
  displayIdInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      joinChannelWithOid(displayIdInput.value);
    }
  });

  document.querySelectorAll("[data-digit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (currentDigits.length >= 3) return;
      currentDigits += btn.getAttribute("data-digit");
      updateDialerView();
    });
  });

  btnClear.addEventListener("click", () => {
    currentDigits = "";
    updateDialerView();
  });

  btnBack.addEventListener("click", () => {
    currentDigits = currentDigits.slice(0, -1);
    updateDialerView();
  });

  btnQuickNext.addEventListener("click", () => {
    const base = activeCall?.number ? Number(activeCall.number) : lastSentNumber;
    const next = Math.min(999, (isFinite(base) ? base : 0) + 1);
    currentDigits = String(next);
    updateDialerView();
  });

  btnSend.addEventListener("click", () => {
    if (!currentDigits || !channelId || !activeSocket?.connected) return;
    const num = currentDigits;
    currentDigits = "";
    sendTokenNumber(num);
    updateDialerView();
  });

  if (btnRecall) {
    btnRecall.addEventListener("click", () => {
      if (activeCall?.number) sendTokenNumber(activeCall.number);
    });
  }

  window.addEventListener("keydown", (event) => {
    if (keyModal.classList.contains("active")) return;
    if (/^\d$/.test(event.key) && currentDigits.length < 3) {
      currentDigits += event.key;
      updateDialerView();
    } else if (event.key === "Backspace") {
      currentDigits = currentDigits.slice(0, -1);
      updateDialerView();
    } else if (event.key === "Escape") {
      currentDigits = "";
      updateDialerView();
    } else if (event.key === "Enter" && currentDigits && channelId && activeSocket?.connected) {
      const num = currentDigits;
      currentDigits = "";
      sendTokenNumber(num);
      updateDialerView();
    }
  });

  setInterval(() => {
    if (activeCall?.sentAt && activeElapsed) {
      activeElapsed.textContent = formatElapsed(activeCall.sentAt);
    }
  }, 1000);

  updateBadge();
  updateDialerView();
  connect();
}
