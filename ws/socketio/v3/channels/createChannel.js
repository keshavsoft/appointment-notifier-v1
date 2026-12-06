import { createChannel as addChannel } from "./registry.js";

export function createDisplayChannel(display) {
  return addChannel(display);
}
