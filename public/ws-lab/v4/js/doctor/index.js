import bindings from "./bindings.json" with { type: "json" };
import MonacoEditor from "../MonacoEditor.js";
import actions from "./actions.js";
export default async function initDoctor() {
  const responseEditor = new MonacoEditor({ elementId: "doctorResponseEditorId", value: JSON.stringify({ note: "Click Init Doctor." }, null, 2), options: { readOnly: true, fontSize: 12 } });
  const requestEditor = new MonacoEditor({ elementId: "doctorRequestEditorId", value: JSON.stringify({ type: "doctor.init", channelId: 1 }, null, 2), options: { fontSize: 12 } });
  const logEditor = new MonacoEditor({ elementId: "doctorLogEditorId", value: "[]", options: { readOnly: true, fontSize: 11 } });
  await Promise.all([responseEditor.initialize(), requestEditor.initialize(), logEditor.initialize()]);
  actions.setContext({ responseEditor, requestEditor, logEditor, statusElement: document.getElementById("doctorStatus") });
  const bindEvents = window.ks?.domPrimitive?.bindings?.bindEvents || window.ks?.bindEvents;
  if (typeof bindEvents !== "function") throw new Error("dom-primitive-bindings bindEvents is unavailable on window.ks.");
  bindEvents(document.getElementById("panel-doctor"), bindings, actions);
  window.addEventListener("ws-lab:message", ({ detail }) => actions.handleMessage(detail));
  window.addEventListener("ws-lab:connection", ({ detail }) => actions.handleConnection(detail));
  return { responseEditor, requestEditor, logEditor };
}
