import test from "node:test";
import assert from "node:assert/strict";
import { registerConnection, unregisterConnection, connectedClients, getDisplay } from "../registry.js";

function fakeSocket() {
  return { readyState: 1, send() {}, close() {} };
}

test("registers every socket in one OID map with sequential connection numbers", () => {
  connectedClients.clear();
  const display = registerConnection(fakeSocket(), "display");
  const doctor = registerConnection(fakeSocket(), "dr");

  assert.equal(connectedClients.size, 2);
  assert.equal(display.connectionNumber + 1, doctor.connectionNumber);
  assert.match(display.oid, /^[0-9a-f-]{36}$/i);
  assert.equal(display.displayId, "DISPLAY-001");
  assert.equal(doctor.displayId, null);
  assert.equal(getDisplay("DISPLAY-001"), display);

  connectedClients.clear();
});

test("removes only the socket that owns the OID", () => {
  connectedClients.clear();
  const ws = fakeSocket();
  const record = registerConnection(ws, "display");
  const replacement = fakeSocket();
  const other = { ...record, ws: replacement };
  connectedClients.set(record.oid, other);

  assert.equal(unregisterConnection(ws), null);
  assert.equal(connectedClients.get(record.oid), other);
  connectedClients.clear();
});
