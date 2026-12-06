import bindings from "./bindings.json" with { type: "json" };
import MonacoEditor from "../MonacoEditor.js";
import actions from "./actions.js";

export default async function initSocketLines() {
  const editor = new MonacoEditor({
    elementId: "socketJsonEditorId",
    value: JSON.stringify({ note: "Select a message from the log to inspect its JSON." }, null, 2),
    options: { readOnly: true, fontSize: 13 }
  });
  await editor.initialize();
  actions.setContext({ editor });

  const bindEvents = window.ks?.domPrimitive?.bindings?.bindEvents || window.ks?.bindEvents;
  if (typeof bindEvents !== "function") throw new Error("dom-primitive-bindings bindEvents is unavailable on window.ks.");
  bindEvents(document.body, bindings, actions);
  return { editor };
}
