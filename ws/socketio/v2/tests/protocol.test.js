import test from "node:test";
import assert from "node:assert/strict";
import { connectedClients, getAvailableChannels, resetRegistryForTests } from "../registry.js";
import { onMessage } from "../handlers/onMessage/index.js";

function socket() {
  return {
    connected: true,
    data: {},
    sent: [],
    rooms: new Set(),
    join(room) { this.rooms.add(room); },
    to(room) { return { emit: (event, value) => { for (const item of connectedClients.values()) { if (item.socket !== this && item.socket.rooms?.has(room)) item.socket.emit(event, value); } } }; },
    emit(event, value) {
      if (event === "message") this.sent.push(value);
    },
    last() { return this.sent.at(-1); }
  };
}

function message(socketInstance, data) {
  const start = socketInstance.sent.length;
  onMessage(data, socketInstance);
  return socketInstance.sent[start] || socketInstance.last();
}

test.beforeEach(() => resetRegistryForTests());

test("display.init returns the frozen Display contract", () => {
  const display = socket();
  const response = message(display, { type: "display.init" });
  assert.equal(response.type, "display.ready");
  assert.equal(response.huid, 1);
  assert.equal(response.role, "display");
  assert.deepEqual(response.availableChannels, []);
  assert.equal(response.nextChannelId, 1);
  assert.match(response.oid, /^[0-9a-f-]{36}$/i);
  assert.equal(connectedClients.size, 1);
});

test("doctor.init without channel details initializes the Doctor connection", () => {
  const doctor = socket();
  const response = message(doctor, { type: "doctor.init" });
  assert.deepEqual(Object.keys(response).sort(), ["huid", "oid", "role", "type"].sort());
  assert.equal(response.type, "doctor.ready");
  assert.equal(response.role, "doctor");
  assert.equal(response.huid, 1);
});

test("OID path assigns a new channel to the selected Display and Doctor", () => {
  const display = socket();
  const doctor = socket();
  const displayReady = message(display, { type: "display.init" });
  message(doctor, { type: "doctor.init" });
  const result = message(doctor, { type: "doctor.init", oid: displayReady.oid, channelId: displayReady.nextChannelId });
  assert.deepEqual(result, { type: "doctor.init.result", connected: true, channelId: 1 });
  assert.deepEqual(connectedClients.get(displayReady.oid).channelIds, [1]);
  const doctorRecord = [...connectedClients.values()].find((record) => record.role === "doctor");
  assert.equal(doctorRecord.channelId, 1);
  assert.equal(doctorRecord.displayOid, displayReady.oid);
});

test("OID path rejects an unknown OID", () => {
  const doctor = socket();
  message(doctor, { type: "doctor.init" });
  const result = message(doctor, { type: "doctor.init", oid: "missing", channelId: 1 });
  assert.equal(result.code, "channel.not.authorized");
});

test("an explicitly supplied empty OID is not treated as the OID-absent path", () => {
  const doctor = socket();
  message(doctor, { type: "doctor.init" });
  const result = message(doctor, { type: "doctor.init", oid: "", channelId: 1 });
  assert.equal(result.code, "channel.not.authorized");
});

test("OID path rejects a channel ID that is already assigned", () => {
  const display = socket();
  const doctorA = socket();
  const doctorB = socket();
  const displayReady = message(display, { type: "display.init" });
  message(doctorA, { type: "doctor.init" });
  message(doctorB, { type: "doctor.init" });
  message(doctorA, { type: "doctor.init", oid: displayReady.oid, channelId: 7 });
  const result = message(doctorB, { type: "doctor.init", oid: displayReady.oid, channelId: 7 });
  assert.equal(result.code, "channel.already.exists");
});

test("OID-absent path joins an existing channel by channelId", () => {
  const display = socket();
  const creator = socket();
  const joiningDoctor = socket();
  const displayReady = message(display, { type: "display.init" });
  message(creator, { type: "doctor.init" });
  message(creator, { type: "doctor.init", oid: displayReady.oid, channelId: 4 });
  message(joiningDoctor, { type: "doctor.init" });
  const result = message(joiningDoctor, { type: "doctor.init", channelId: 4 });
  assert.equal(result.type, "doctor.init.result");
  assert.equal(result.connected, true);
  const record = [...connectedClients.values()].find((item) => item.socket === joiningDoctor);
  assert.equal(record.channelId, 4);
  assert.equal(record.displayOid, displayReady.oid);
});

test("OID-absent path rejects an unavailable channel", () => {
  const doctor = socket();
  message(doctor, { type: "doctor.init" });
  const result = message(doctor, { type: "doctor.init", channelId: 99 });
  assert.equal(result.code, "channel.not.available");
});

test("Display ready reports channels currently registered in the Map", () => {
  const displayA = socket();
  const displayB = socket();
  const doctor = socket();
  const readyA = message(displayA, { type: "display.init" });
  message(displayB, { type: "display.init" });
  message(doctor, { type: "doctor.init" });
  message(doctor, { type: "doctor.init", oid: readyA.oid, channelId: 2 });
  const readyB = message(displayB, { type: "display.init" });
  assert.deepEqual(readyB.availableChannels, [{ channelId: 2 }]);
  assert.deepEqual(getAvailableChannels(), [{ channelId: 2 }]);
  assert.equal(readyB.nextChannelId, 3);
});

test("Doctor cannot select a channel before its own connection is initialized", () => {
  const doctor = socket();
  const result = message(doctor, { type: "doctor.init", channelId: 1 });
  assert.equal(result.code, "doctor.initialize.first");
});

test("disconnect removes the initialized socket from the registry", async () => {
  const { onDisconnect } = await import("../handlers/onDisconnect/index.js");
  const doctor = socket();
  message(doctor, { type: "doctor.init" });
  assert.equal(connectedClients.size, 1);
  onDisconnect(doctor);
  assert.equal(connectedClients.size, 0);
});


test("channel.message is delivered from the Doctor to the Display in the joined room", () => {
  const display = socket();
  const doctor = socket();
  const displayReady = message(display, { type: "display.init" });
  message(doctor, { type: "doctor.init" });
  message(doctor, { type: "doctor.init", oid: displayReady.oid, channelId: 1 });

  const receivedBefore = display.sent.length;
  const result = message(doctor, {
    type: "channel.message",
    channelId: 1,
    data: { text: "Hello from Doctor" }
  });

  assert.equal(result.type, "channel.message.result");
  assert.equal(result.delivered, true);
  const received = display.sent.slice(receivedBefore).find((item) => item.type === "channel.message");
  assert.deepEqual(received.data, { text: "Hello from Doctor" });
  assert.equal(received.channelId, 1);
  assert.equal(received.from.role, "doctor");
});
