import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_STORE_PATH = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../../../data/displays.json"
);

function createEmptyStore() {
  return { nextHuid: 1, nextChannelId: 1, displays: {} };
}

export function createDisplayStore(filePath = DEFAULT_STORE_PATH) {
  let cache = null;

  function load() {
    if (cache) return cache;
    if (!existsSync(filePath)) {
      cache = createEmptyStore();
      return cache;
    }
    try {
      const raw = JSON.parse(readFileSync(filePath, "utf8"));
      cache = {
        nextHuid: Number.isSafeInteger(raw?.nextHuid) && raw.nextHuid >= 1 ? raw.nextHuid : 1,
        nextChannelId: Number.isSafeInteger(raw?.nextChannelId) && raw.nextChannelId >= 1 ? raw.nextChannelId : 1,
        displays: raw?.displays && typeof raw.displays === "object" ? raw.displays : {}
      };
    } catch {
      cache = createEmptyStore();
    }
    return cache;
  }

  function save() {
    const data = load();
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
  }

  function getDisplay(oid) {
    const key = String(oid || "").trim();
    if (!key) return null;
    return load().displays[key] || null;
  }

  function createDisplay(oid) {
    const store = load();
    const now = new Date().toISOString();
    const record = {
      oid,
      huid: store.nextHuid++,
      channelId: null,
      doctorHuid: null,
      createdAt: now,
      updatedAt: now
    };
    store.displays[oid] = record;
    save();
    return record;
  }

  function allocateHuid() {
    const store = load();
    const huid = store.nextHuid++;
    save();
    return huid;
  }

  function assignChannelToDisplay(oid, doctorHuid = null) {
    const store = load();
    const record = store.displays[String(oid || "").trim()];
    if (!record) return null;

    if (!Number.isSafeInteger(record.channelId) || record.channelId < 1) {
      record.channelId = store.nextChannelId++;
    }
    if (doctorHuid !== null && doctorHuid !== undefined) {
      record.doctorHuid = doctorHuid;
    }
    record.updatedAt = new Date().toISOString();
    save();
    return record;
  }

  function detachChannelFromDisplay(oid) {
    const store = load();
    const record = store.displays[String(oid || "").trim()];
    if (!record) return null;
    record.channelId = null;
    record.doctorHuid = null;
    record.updatedAt = new Date().toISOString();
    save();
    return record;
  }

  function setChannelForDisplay(oid, channelId) {
    const store = load();
    const record = store.displays[String(oid || "").trim()];
    const numericId = Number(channelId);
    if (!record || !Number.isSafeInteger(numericId) || numericId < 1) return null;
    record.channelId = numericId;
    record.doctorHuid = null;
    if (store.nextChannelId <= numericId) {
      store.nextChannelId = numericId + 1;
    }
    record.updatedAt = new Date().toISOString();
    save();
    return record;
  }

  function deleteDisplay(oid) {
    const store = load();
    const key = String(oid || "").trim();
    if (!key || !store.displays[key]) return false;
    delete store.displays[key];
    save();
    return true;
  }

  function listDisplays() {
    return Object.values(load().displays).map((record) => ({ ...record }));
  }

  function peekNextChannelId() {
    return load().nextChannelId;
  }

  function reset() {
    cache = createEmptyStore();
    save();
  }

  return {
    filePath,
    getDisplay,
    createDisplay,
    allocateHuid,
    assignChannelToDisplay,
    detachChannelFromDisplay,
    setChannelForDisplay,
    deleteDisplay,
    listDisplays,
    peekNextChannelId,
    reset
  };
}

export const defaultDisplayStore = createDisplayStore();
