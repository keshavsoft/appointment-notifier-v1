import { initializeClient } from "../connections/registerConnection.js";
import { sendError } from "../utils/send.js";

export function initializeDisplay(socket) {
  const result = initializeClient(socket, "display");
  if (result?.error) return sendError(socket, result.error, result.message);
  return result;
}

export function initializeDoctor(socket) {
  const result = initializeClient(socket, "doctor");
  if (result?.error) return sendError(socket, result.error, result.message);
  return result;
}
