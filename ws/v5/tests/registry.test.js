import test from "node:test";
import assert from "node:assert/strict";
import {
  connectedClients,
  registerConnection,
  unregisterConnection,
  getConnection,
  getConnectionSummaries,
  getOnlineCounts,
  resetRegistryForTests
} from "../registry.js";

function fakeSocket() {
  return { readyState: 1, sent: [], send(value) { this.sent.push(JSON.parse(value)); } };
}

test.beforeEach(() => resetRegistryForTests());

test("registers every role in one Map with OID and sequential connection number", () => {
  const display = registerConnection(fakeSocket(), "display");
  const doctor = registerConnection(fakeSocket(), "dr");
  const mobile = registerConnection(fakeSocket(), "mobile");
  assert.equal(connectedClients.size, 3);
  assert.equal(display.connectionNumber, 1);
  assert.equal(doctor.connectionNumber, 2);
  assert.equal(mobile.connectionNumber, 3);
  assert.match(display.oid, /^[0-9a-f-]{36}$/i);
  assert.equal(display.displayId, "DISPLAY-001");
  assert.equal(doctor.displayId, null);
  assert.equal(mobile.displayId, null);
});

test("display IDs increment only for display connections", () => {
  registerConnection(fakeSocket(), "dr");
  const first = registerConnection(fakeSocket(), "display");
  const second = registerConnection(fakeSocket(), "display");
  assert.equal(first.displayId, "DISPLAY-001");
  assert.equal(second.displayId, "DISPLAY-002");
});

test("unregister removes only the exact socket stored for its OID", () => {
  const ws = fakeSocket();
  const record = registerConnection(ws, "display");
  assert.equal(getConnection(record.oid), record);
  assert.equal(unregisterConnection({ oid: record.oid }), null);
  assert.equal(unregisterConnection(ws), record);
  assert.equal(connectedClients.size, 0);
});

test("connection summaries expose identifiers but never the WebSocket object", () => {
  registerConnection(fakeSocket(), "display");
  registerConnection(fakeSocket(), "dr");
  const list = getConnectionSummaries();
  assert.deepEqual(list, [
    { oid: list[0].oid, connectionNumber: 1, role: "display", displayId: "DISPLAY-001" },
    { oid: list[1].oid, connectionNumber: 2, role: "dr", displayId: null }
  ]);
  assert.equal(typeof list[0].oid, "string");
  assert.equal("ws" in list[0], false);
});

test("online counts are derived from active Map records", () => {
  registerConnection(fakeSocket(), "display");
  registerConnection(fakeSocket(), "display");
  registerConnection(fakeSocket(), "dr");
  assert.deepEqual(getOnlineCounts(), { total: 3, display: 2, dr: 1, mobile: 0 });
});
