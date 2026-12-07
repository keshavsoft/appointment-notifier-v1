import { displayState } from "../state/store.js";

function getAudioContext() {
  if (!displayState.audioCtx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (Audio) displayState.audioCtx = new Audio();
  }

  if (displayState.audioCtx?.state === "suspended") {
    try {
      displayState.audioCtx.resume();
    } catch (error) {
      // The HTML audio fallback below remains available.
    }
  }

  return displayState.audioCtx;
}

export function unlockDisplayAudio() {
  getAudioContext();
}

export function playTokenAudio(numStr) {
  const n = Number(numStr);
  if (!Number.isFinite(n) || n < 1 || n > 99) return;

  const fname = n <= 10
    ? `${n < 10 ? "0" : ""}${n}.wav`
    : `${n}.mp3`;
  const url = `/audio/te/${fname}`;
  const ctx = getAudioContext();
  const backupAudio = document.getElementById("backupAudio");

  let index = 0;

  function playNext() {
    if (index >= 1) return;
    index += 1;

    if (ctx && ctx.state !== "closed") {
      if (displayState.audioCache[url]) {
        const source = ctx.createBufferSource();
        source.buffer = displayState.audioCache[url];
        source.connect(ctx.destination);
        source.start(0);
        return;
      }

      fetch(url)
        .then((response) => {
          if (!response.ok) throw new Error(`Audio request failed: ${response.status}`);
          return response.arrayBuffer();
        })
        .then((buffer) => ctx.decodeAudioData(buffer))
        .then((decoded) => {
          displayState.audioCache[url] = decoded;
          const source = ctx.createBufferSource();
          source.buffer = decoded;
          source.connect(ctx.destination);
          source.start(0);
        })
        .catch(() => {
          playWithHtmlAudio();
        });
      return;
    }

    playWithHtmlAudio();
  }

  function playWithHtmlAudio() {
    if (!backupAudio) return;
    backupAudio.pause();
    backupAudio.currentTime = 0;
    backupAudio.src = url;
    const result = backupAudio.play();
    if (result && typeof result.catch === "function") result.catch(() => {});
  }

  playNext();
}
