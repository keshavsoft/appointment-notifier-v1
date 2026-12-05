import test from "node:test";
import assert from "node:assert/strict";
import { connectedClients, registerConnection } from "../registry.js";
import { selectDisplay } from "../messages/selectDisplay.js";
import { call } from "../messages/call.js";

function fakeSocket() {
  return {
    readyState: 1,
    sent: [],
    send(value) { this.sent.push(JSON.parse(value)); }
  };
}

test("doctor selects a display using the QR OID and Display ID", () => {
  connectedClients.clear();
  const displayWs = fakeSocket();
  const doctorWs = fakeSocket();
  const display = registerConnection(displayWs, "display");
  registerConnection(doctorWs, "dr");

  selectDisplay({ oid: display.oid, displayId: display.displayId }, doctorWs);
  assert.equal(doctorWs.sent.at(-1).type, "displaySelected");
  assert.equal(doctorWs.sent.at(-1).displayId, display.displayId);
  connectedClients.clear();
});

test("call routes to the selected display and acknowledges the sender", () => {
  connectedClients.clear();
  const displayWs = fakeSocket();
  const doctorWs = fakeSocket();
  const display = registerConnection(displayWs, "display");
  registerConnection(doctorWs, "dr");

  call({ displayId: display.displayId, number: "25" }, doctorWs);
  assert.equal(displayWs.sent.at(-1).type, "state");
  assert.equal(displayWs.sent.at(-1).announcement.number, "25");
  assert.equal(doctorWs.sent.at(-1).type, "callResult");
  connectedClients.clear();
});
