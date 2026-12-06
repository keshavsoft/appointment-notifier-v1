import bindings from "./bindings.json" with { type: "json" };
import MonacoEditor from "../MonacoEditor.js";
import actions from "./actions.js";

export default async function initDisplay() {
  const responseEditor = new MonacoEditor({ elementId: "displayResponseEditorId", value: JSON.stringify({ note: "Click Init / Refresh." }, null, 2), options: { readOnly: true, fontSize: 12 } });
  const shareEditor = new MonacoEditor({ elementId: "displayShareEditorId", value: JSON.stringify({ note: "The Doctor request will appear here." }, null, 2), options: { readOnly: true, fontSize: 12 } });
  const logEditor = new MonacoEditor({ elementId: "displayLogEditorId", value: "[]", options: { readOnly: true, fontSize: 11 } });
  await Promise.all([responseEditor.initialize(), shareEditor.initialize(), logEditor.initialize()]);
  actions.setContext({ responseEditor, shareEditor, logEditor, statusElement: document.getElementById("displayStatus") });
  const bindEvents = window.ks?.domPrimitive?.bindings?.bindEvents || window.ks?.bindEvents;
  if (typeof bindEvents !== "function") throw new Error("dom-primitive-bindings bindEvents is unavailable on window.ks.");
  bindEvents(document.getElementById("panel-display"), bindings, actions);
  window.addEventListener("ws-lab:message", ({ detail }) => actions.handleMessage(detail));
  window.addEventListener("ws-lab:connection", ({ detail }) => actions.handleConnection(detail));
  return { responseEditor, shareEditor, logEditor };
}
