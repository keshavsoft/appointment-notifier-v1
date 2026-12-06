import { registerConnection } from "../registry.js";
import { send } from "../utils/send.js";

export function initializeClient(socket, role) {
  if (!["display", "doctor"].includes(role)) {
    return { error: "role.invalid", message: "Role must be display or doctor." };
  }

  const existing = socket.data.oid;
  if (existing) {
    return { error: "connection.already.initialized", message: "This connection is already initialized." };
  }

  const client = registerConnection(socket, role);
  const ready = {
    type: `${role}.ready`,
    oid: client.oid,
    huid: client.huid,
    role
  };

  if (role === "display") ready.nextChannelId = 1;
  send(socket, ready);
  return client;
}
