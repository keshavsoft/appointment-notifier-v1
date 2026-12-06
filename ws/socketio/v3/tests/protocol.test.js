import test from "node:test";
import assert from "node:assert/strict";
import { registerConnection, getActiveConnection, resetConnections } from "../registry.js";
import { createDisplayChannel } from "../channels/createChannel.js";
import { joinClientToChannel } from "../channels/joinChannel.js";
import { transmitChannelMessage } from "../channels/transmitChannelMessage.js";
import { resetChannels, getChannel } from "../channels/registry.js";

function fakeSocket(id) {
  return {
    id, connected: true, data: {}, rooms: new Set(), received: [],
    join(room) { this.rooms.add(room); },
    emit(event, data) { this.received.push({ event, data }); }
  };
}

test("channel messages reach only members of the addressed channel", () => {
  resetConnections();
  resetChannels();

  const displayA = fakeSocket("display-a");
  const doctorA = fakeSocket("doctor-a");
  const displayB = fakeSocket("display-b");
  const doctorB = fakeSocket("doctor-b");

  const a = registerConnection(displayA, "display");
  const doctorARecord = registerConnection(doctorA, "doctor");
  const b = registerConnection(displayB, "display");
  const doctorBRecord = registerConnection(doctorB, "doctor");

  const channelA = createDisplayChannel(a);
  const channelB = createDisplayChannel(b);
  joinClientToChannel(channelA.channelId, doctorA);
  joinClientToChannel(channelB.channelId, doctorB);

  const payload = { type: "queue.update", token: "A-101" };
  const delivered = transmitChannelMessage(channelA.channelId, doctorA, payload);

  assert.equal(delivered.channelId, channelA.channelId);
  assert.equal(displayA.received.length, 1);
  assert.equal(displayB.received.length, 0);
  assert.equal(doctorB.received.length, 0);
  assert.equal(doctorA.received.length, 0);
  assert.equal(getChannel(channelB.channelId).members.has(doctorB), true);
  assert.equal(getActiveConnection(doctorA, ["doctor"]).huid, doctorARecord.huid);
  assert.equal(getActiveConnection(doctorB, ["doctor"]).huid, doctorBRecord.huid);
});
