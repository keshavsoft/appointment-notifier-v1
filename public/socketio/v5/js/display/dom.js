import { numberToTeluguWords } from "../shared/teluguWords.js";

export function updateDisplayView(tokenElement, spellingElement, elapsedElement, activeCall) {
  if (!activeCall || !activeCall.number) {
    tokenElement.textContent = "--";
    spellingElement.textContent = "కాల్ కోసం వేచి ఉంది…";
    elapsedElement.textContent = "తదుపరి కాల్ కోసం వేచి ఉంది";
    return;
  }
  tokenElement.textContent = String(activeCall.number);
  spellingElement.textContent = numberToTeluguWords(activeCall.number);
  const sec = Math.max(0, Math.floor((Date.now() - (activeCall.sentAt || Date.now())) / 1000));
  elapsedElement.textContent = `${sec}సె క్రితం పిలవబడింది`;
}

export function updateConnectionStatus(pillElement, textElement, text, online) {
  textElement.textContent = text;
  pillElement.classList.toggle("online", Boolean(online));
}

export function updateVoiceButton(button, isEnabled) {
  button.textContent = isEnabled ? "🔊 వాయిస్ ఆన్" : "🔇 వాయిస్ ఆఫ్";
}
