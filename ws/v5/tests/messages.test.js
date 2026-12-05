import test from "node:test";
import assert from "node:assert/strict";
import { registerConnection, resetRegistryForTests } from "../registry.js";
import { getConnections } from "../messages/getConnections.js";
import { updateDisplay } from "../messages/updateDisplay.js";
import { call } from "../messages/call.js";
import { globalAnnouncement } from "../messages/globalAnnouncement.js";

function socket() {
  return {
    readyState: 1,
    sent: [],
    send(value) { this.sent.push(JSON.parse(value)); },
    last() { return this.sent.at(-1); }
  };
}

test.beforeEach(() => resetRegistryForTests());

test("getConnections returns safe connection summaries", () => {
  const doctorWs = socket();
  const display = registerConnection(socket(), "display");
  registerConnection(doctorWs, "dr");
  getConnections({}, doctorWs);
  const response = doctorWs.last();
  assert.equal(response.type, "connectionsList");
  assert.equal(response.connections.length, 2);
  assert.equal(response.connections[0].displayId, display.displayId);
  assert.equal(response.connections[0].oid, display.oid);
  assert.equal("ws" in response.connections[0], false);
});

test("updateDisplay validates display OID, role and Display ID", () => {
  const doctorWs = socket();
  const displayWs = socket();
  registerConnection(doctorWs, "dr");
  const display = registerConnection(displayWs, "display");
  updateDisplay({ oid: display.oid, displayId: display.displayId }, doctorWs);
  assert.equal(doctorWs.last().type, "displayUpdated");
  assert.equal(doctorWs.last().selected.displayId, "DISPLAY-001");
});

test("call sends a token only to the selected display", () => {
  const doctorWs = socket();
  const displayWs = socket();
  const otherDisplayWs = socket();
  registerConnection(doctorWs, "dr");
  const display = registerConnection(displayWs, "display");
  registerConnection(otherDisplayWs, "display");
  call({ displayId: display.displayId, number: "25" }, doctorWs);
  assert.equal(displayWs.last().type, "state");
  assert.equal(displayWs.last().announcement.number, "25");
  assert.equal(otherDisplayWs.sent.length, 0);
  assert.equal(doctorWs.last().type, "callResult");
});

test("global announcement is delivered to every display and not doctors", () => {
  const doctorWs = socket();
  const displayA = socket();
  const displayB = socket();
  const otherDoctor = socket();
  registerConnection(doctorWs, "dr");
  registerConnection(displayA, "display");
  registerConnection(displayB, "display");
  registerConnection(otherDoctor, "dr");
  globalAnnouncement({ number: "7" }, doctorWs);
  assert.equal(displayA.last().cause, "global");
  assert.equal(displayB.last().cause, "global");
  assert.equal(otherDoctor.sent.length, 0);
  assert.equal(doctorWs.last().type, "globalResult");
});
