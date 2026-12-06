import bindings from "./bindings.json" with { type: "json" };
import MonacoEditor from "../shared/MonacoEditor.js";
import actions from "./actions.js";
import { showError } from "../shared/bootstrap.js";

async function start() {
  const readyEditor = new MonacoEditor({ elementId: "doctorReadyEditorId", value: '{\n  "note": "Click Init Doctor."\n}', options: { readOnly: true, fontSize: 12 } });
  const requestEditor = new MonacoEditor({ elementId: "doctorRequestEditorId", value: '{\n  "type": "doctor.init",\n  "channelId": 1\n}', options: { fontSize: 12 } });
  const resultEditor = new MonacoEditor({ elementId: "doctorResultEditorId", value: '{\n  "note": "The server result will appear here."\n}', options: { readOnly: true, fontSize: 12 } });
  const logEditor = new MonacoEditor({ elementId: "doctorLogEditorId", value: "[]", options: { readOnly: true, fontSize: 11 } });
  await Promise.all([readyEditor.initialize(), requestEditor.initialize(), resultEditor.initialize(), logEditor.initialize()]);
  actions.setContext({ readyEditor, requestEditor, resultEditor, logEditor, statusElement: document.getElementById("doctorStatus") });
  const bindEvents = window.ks?.domPrimitive?.bindings?.bindEvents || window.ks?.bindEvents;
  if (typeof bindEvents !== "function") throw new Error("dom-primitive-bindings bindEvents is unavailable on window.ks.");
  bindEvents(document.body, bindings, actions);
  window.addEventListener("ws-lab:message", ({ detail }) => actions.handleMessage(detail));
  window.addEventListener("ws-lab:connection", ({ detail }) => actions.handleConnection(detail));
}
start().catch(showError);
