import {
  registerConnection,
  getConnection,
  getAvailableChannels,
  getNextChannelId
} from "../registry.js";
import { send, sendError } from "../utils/send.js";

function readyMessage(record) {
  const response = {
    type: `${record.role}.ready`,
    oid: record.oid,
    huid: record.huid,
    role: record.role
  };

  if (record.role === "display") {
    response.availableChannels = getAvailableChannels();
    response.nextChannelId = getNextChannelId();
  }

  return response;
}

function initialize(socket, role) {
  if (socket.data.oid) {
    const existing = getConnection(socket.data.oid);
    if (existing?.role === role && existing.socket === socket) return send(socket, readyMessage(existing));
    return sendError(socket, "connection.already.initialized", "This connection is already initialized.");
  }

  const record = registerConnection(socket, role);
  send(socket, readyMessage(record));
}

export function initializeDisplay(socket) {
  return initialize(socket, "display");
}

export function initializeDoctor(socket) {
  return initialize(socket, "doctor");
}
