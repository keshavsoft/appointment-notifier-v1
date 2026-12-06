import { createChannelSocket, closeChannelSocket, emitMessage } from "../shared/socketioClient.js";
import { updateDisplayView, updateConnectionStatus, updateVoiceButton } from "./dom.js";
import { createAudioContext, resumeAudioContext, playAnnouncementAudio } from "./audio.js";

const tokenNum = document.getElementById("tokenNum");
const tokenSpell = document.getElementById("tokenSpell");
const elapsedTime = document.getElementById("elapsedTime");
const connStatusPill = document.getElementById("connStatusPill");
const connStatusText = document.getElementById("connStatusText");
const voiceToggle = document.getElementById("voiceToggle");
const badgeKeyText = document.getElementById("badgeKeyText");
const metaDisplayVal = document.getElementById("metaDisplayVal");
const keyModal = document.getElementById("keyModal");
const qrCode = document.getElementById("qrCode");
const qrFallback = document.getElementById("qrFallback");
const registrationDisplayId = document.getElementById("registrationDisplayId");
const registrationOidText = document.getElementById("registrationOidText");
const channelStatusText = document.getElementById("channelStatusText");
const btnCopyUrl = document.getElementById("btnCopyUrl");
const btnOpenDoctor = document.getElementById("btnOpenDoctor");
const btnCopyOid = document.getElementById("btnCopyOid");
const btnCopySetup = document.getElementById("btnCopySetup");
const btnCloseRegistration = document.getElementById("btnCloseRegistration");

let oid = "";
let huid = null;
let doctorInviteUrl = "";
let activeCall = null;
let voiceEnabled = true;
let activeSocket = null;
let audioCtx = null;
const audioCache = {};
const joinedChannels = new Set();

function updateDisplayIdentityLabels() {
  if (!huid) return;
  const label = `#${huid}`;
  const channelList = [...joinedChannels].map((id) => `#${id}`).join(", ");
  badgeKeyText.textContent = channelList ? `${label} · Ch ${channelList}` : label;
  metaDisplayVal.textContent = channelList ? `${label} · Ch ${channelList}` : label;
  registrationDisplayId.textContent = label;
}

function showRegistration() {
  if (!oid || !huid) return;
  const doctorUrl = new URL("./doctor.html", location.href);
  doctorUrl.searchParams.set("oid", oid);
  doctorInviteUrl = doctorUrl.href;

  updateDisplayIdentityLabels();
  registrationOidText.textContent = oid;
  qrFallback.textContent = doctorInviteUrl;
  btnOpenDoctor.href = doctorInviteUrl;
  btnOpenDoctor.removeAttribute("aria-disabled");
  qrCode.replaceChildren();

  if (window.QRCode) {
    new window.QRCode(qrCode, {
      text: doctorInviteUrl,
      width: 200,
      height: 200,
      colorDark: "#07131d",
      colorLight: "#ffffff",
      correctLevel: window.QRCode.CorrectLevel.M
    });
  } else {
    qrCode.textContent = "QR library unavailable. Copy the OID or URL below.";
  }

  btnCopyUrl.disabled = false;
  btnCopyOid.disabled = false;
  btnCopySetup.disabled = false;
  keyModal.classList.add("active");
}

function connect() {
  closeChannelSocket(activeSocket);
  updateConnectionStatus(connStatusPill, connStatusText, "కనెక్ట్ అవుతోంది…", false);

  const socket = createChannelSocket({
    onConnect: () => {
      if (activeSocket !== socket) return;
      updateConnectionStatus(connStatusPill, connStatusText, "సర్వర్‌కు కనెక్ట్ అయింది", true);
      emitMessage(socket, { type: "display.init" });
    },
    onDisconnect: () => {
      if (activeSocket !== socket) return;
      oid = "";
      huid = null;
      doctorInviteUrl = "";
      joinedChannels.clear();
      btnCopyUrl.disabled = true;
      btnOpenDoctor.setAttribute("aria-disabled", "true");
      btnCopyOid.disabled = true;
      btnCopySetup.disabled = true;
      updateConnectionStatus(connStatusPill, connStatusText, "డిస్‌కనెక్ట్ అయింది", false);
      badgeKeyText.textContent = "కనెక్ట్ అవుతోంది";
      channelStatusText.textContent = "No channel joined yet";
    },
    onError: () => {
      if (activeSocket !== socket) return;
      updateConnectionStatus(connStatusPill, connStatusText, "కనెక్షన్ సమస్య", false);
    },
    onMessage: (message) => {
      if (activeSocket !== socket || !message) return;

      if (message.type === "display.ready") {
        oid = message.oid;
        huid = message.huid;
        joinedChannels.clear();
        activeCall = null;
        channelStatusText.textContent = "Waiting for Doctor to join channel…";
        updateDisplayView(tokenNum, tokenSpell, elapsedTime, activeCall);
        showRegistration();
        return;
      }

      if (message.type === "display.channel.ready") {
        joinedChannels.add(message.channelId);
        updateDisplayIdentityLabels();
        channelStatusText.textContent = `Channel ${message.channelId} · Doctor #${message.doctorHuid} paired`;
        keyModal.classList.remove("active");
        return;
      }

      if (message.type === "channel.message") {
        const rawNumber = message.data?.number ?? message.data?.token;
        if (rawNumber === undefined || rawNumber === null || String(rawNumber).trim() === "") return;
        const sentAt = Number(message.data?.sentAt) || Date.parse(message.sentAt) || Date.now();
        activeCall = { number: String(rawNumber).trim(), sentAt };
        updateDisplayView(tokenNum, tokenSpell, elapsedTime, activeCall);
        if (voiceEnabled) {
          playAnnouncementAudio(audioCtx, audioCache, activeCall.number);
        }
      }
    }
  });

  activeSocket = socket;
}

async function copyText(button, text, doneLabel) {
  if (!text) return;
  const original = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = doneLabel;
  } catch {
    button.textContent = "Copy failed";
  }
  setTimeout(() => { button.textContent = original; }, 1600);
}

btnCopyUrl.addEventListener("click", () => copyText(btnCopyUrl, doctorInviteUrl, "URL Copied ✓"));
btnCopyOid.addEventListener("click", () => copyText(btnCopyOid, oid, "OID Copied ✓"));
btnCopySetup.addEventListener("click", () => {
  const setup = JSON.stringify({ type: "doctor.channel.join", oid }, null, 2);
  copyText(btnCopySetup, setup, "JSON Copied ✓");
});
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
