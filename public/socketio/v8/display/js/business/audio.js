import { displayState } from "../state/store.js";

export function unlockDisplayAudio() {
  if (!displayState.audioCtx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    displayState.audioCtx = Audio ? new Audio() : null;
  }
  if (displayState.audioCtx?.state === "suspended") {
    displayState.audioCtx.resume();
  }
}

export function playTokenAudio(numStr) {
  const n = Number(numStr);
  const ctx = displayState.audioCtx;
  if (!isFinite(n) || n < 1 || n > 99 || !ctx) return;

  const fname = n <= 10 ? `${n < 10 ? "0" : ""}${n}.wav` : `${n}.mp3`;
  const url = `/audio/te/${fname}`;

  if (displayState.audioCache[url]) {
    const src = ctx.createBufferSource();
    src.buffer = displayState.audioCache[url];
    src.connect(ctx.destination);
    src.start(0);
    return;
  }

  fetch(url)
    .then((r) => r.arrayBuffer())
    .then((buf) => ctx.decodeAudioData(buf))
    .then((decoded) => {
      displayState.audioCache[url] = decoded;
      const src = ctx.createBufferSource();
      src.buffer = decoded;
      src.connect(ctx.destination);
      src.start(0);
    })
    .catch(() => {});
}
