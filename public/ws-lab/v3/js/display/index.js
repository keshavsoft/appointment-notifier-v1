import bindings from "./bindings.json" with { type: "json" };
import MonacoEditor from "../MonacoEditor.js";
import actions from "./actions.js";

export default async function initDisplay() {
  const responseEditor = new MonacoEditor({
    elementId: "displayResponseEditorId",
    value: JSON.stringify({ note: "Click Init Display. The display.ready response will appear here." }, null, 2),
    options: { readOnly: true, fontSize: 14 }
  });
  await responseEditor.initialize();

  actions.setContext({
    responseEditor,
    statusElement: document.getElementById("displayStatus"),
    newChannelJson: document.getElementById("newChannelJson"),
    nextChannelBadge: document.getElementById("nextChannelBadge"),
    availableChannelList: document.getElementById("availableChannelList")
  });

  const bindEvents = window.ks?.domPrimitive?.bindings?.bindEvents || window.ks?.bindEvents;
  if (typeof bindEvents !== "function") throw new Error("dom-primitive-bindings bindEvents is unavailable on window.ks.");
  bindEvents(document.getElementById("panel-display"), bindings, actions);

  window.addEventListener("ws-lab:message", ({ detail }) => actions.handleMessage(detail));
  window.addEventListener("ws-lab:connection", ({ detail }) => actions.handleConnection(detail));
  return { responseEditor };
}
