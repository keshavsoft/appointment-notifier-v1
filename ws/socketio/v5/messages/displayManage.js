import { getActiveConnection, removeConnection } from "../registry.js";
import { detachChannel, ensureChannel } from "../channels/registry.js";
import { defaultDisplayStore } from "../storage/displayStore.js";
import { send, sendError } from "../utils/send.js";

export function detachDisplayChannel(socket, options = {}) {
  const display = getActiveConnection(socket, ["display"]);
  if (!display) return sendError(socket, "display.initialize.required", "Initialize Display first.");

  const previousChannelId = display.channelId;
  if (previousChannelId) {
    detachChannel(previousChannelId, socket);
  }

  const store = options.store || defaultDisplayStore;
  store.detachChannelFromDisplay(display.oid);
  display.channelId = null;
  display.doctorHuid = null;

  send(socket, {
    type: "display.channel.detached",
    channelId: previousChannelId,
    huid: display.huid
  });
}

export function switchDisplayChannel(message, socket, options = {}) {
  const display = getActiveConnection(socket, ["display"]);
  if (!display) return sendError(socket, "display.initialize.required", "Initialize Display first.");

  const targetChannelId = Number(message?.channelId);
  if (!Number.isSafeInteger(targetChannelId) || targetChannelId < 1) {
    return sendError(socket, "channel.id.invalid", "Enter a valid positive channel number.");
  }

  if (display.channelId && display.channelId !== targetChannelId) {
    detachChannel(display.channelId, socket);
  }

  const store = options.store || defaultDisplayStore;
  const updated = store.setChannelForDisplay(display.oid, targetChannelId);
  if (!updated) {
    return sendError(socket, "channel.switch.failed", "Unable to switch channel for Display.");
  }

  display.channelId = targetChannelId;
  display.doctorHuid = null;
  ensureChannel(targetChannelId, display);

  send(socket, {
    type: "display.channel.ready",
    channelId: targetChannelId,
    doctorHuid: null
  });
}

export function retireDisplay(socket, options = {}) {
  const display = getActiveConnection(socket, ["display"]);
  if (!display) return sendError(socket, "display.initialize.required", "Initialize Display first.");

  if (display.channelId) {
    detachChannel(display.channelId, socket);
  }

  const store = options.store || defaultDisplayStore;
  store.deleteDisplay(display.oid);
  removeConnection(socket);
  socket.data.oid = null;

  send(socket, {
    type: "display.retired",
    oid: display.oid,
    huid: display.huid
  });
}
