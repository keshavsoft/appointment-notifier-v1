import bindings from "./bindings.json" with { type: "json" };
import MonacoEditor from "../shared/MonacoEditor.js";
import actions from "./actions.js";
import { state } from "../shared/state.js";
import { showError } from "../shared/bootstrap.js";

async function start() {
  const editor = new MonacoEditor({ elementId: "socketJsonEditorId", value: '{\n  "note": "Waiting for communication from Display and Doctor windows."\n}', options: { readOnly: true, fontSize: 12 } });
  await editor.initialize();
  actions.setContext({ editor });
  const bindEvents = window.ks?.domPrimitive?.bindings?.bindEvents || window.ks?.bindEvents;
  if (typeof bindEvents !== "function") throw new Error("dom-primitive-bindings bindEvents is unavailable on window.ks.");
  bindEvents(document.body, bindings, actions);
  if (state.channel) state.channel.addEventListener("message", ({ data }) => {
    if (data?.source === "lab-socketio-v2" && data.type === "log") actions.receive(data.entry);
  });
  else document.getElementById("socketStatus").textContent = "This browser does not support cross-window BroadcastChannel communication.";
}
start().catch(showError);
