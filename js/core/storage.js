import { species } from "../data/species.js";
import { iceEcho, dailyFile, rewardKey } from "../data/missions.js";

export const storageKey = "orbital.exploration";
const speciesIds = species.map(({ id }) => id);

function record(value) {
  return value !== null && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype;
}

function exact(value, keys) {
  return record(value) && Object.keys(value).length === keys.length
    && keys.every((key) => Object.hasOwn(value, key));
}

function uniqueIds(ids, allowed) {
  return Array.isArray(ids) && new Set(ids).size === ids.length
    && Array.from(ids).every((id) => allowed.includes(id));
}

function calendar(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith("0000")) return false;
  const time = new Date(date + "T00:00:00Z");
  return Number.isFinite(time.getTime()) && time.toISOString().slice(0, 10) === date;
}

function validTime({ localDate, completedAt }) {
  // 本機日與 UTC 日分開驗證。保留跨時區與時鐘回撥的原始紀錄。
  return calendar(localDate) && typeof completedAt === "string"
    && /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?Z$/.test(completedAt)
    && calendar(completedAt.slice(0, 10)) && Number.isFinite(Date.parse(completedAt));
}

function validSnapshot(value) {
  if (!exact(value, ["version", "observedSpeciesIds", "favoriteSpeciesIds", "sampledStationIds", "firstSample", "rewards"])) return false;
  const { version, observedSpeciesIds, favoriteSpeciesIds, sampledStationIds, firstSample, rewards } = value;
  if (version !== 1 || !uniqueIds(observedSpeciesIds, speciesIds)
    || !uniqueIds(favoriteSpeciesIds, speciesIds) || !uniqueIds(sampledStationIds, iceEcho.stationIds)
    || !record(rewards)) return false;

  if (!sampledStationIds.length) {
    if (firstSample !== null) return false;
  } else if (!exact(firstSample, ["stationId", "localDate", "completedAt"])
    || firstSample.stationId !== sampledStationIds[0] || !validTime(firstSample)) return false;

  for (const [key, item] of Object.entries(rewards)) {
    if (!exact(item, ["missionId", "targetId", "localDate", "completedAt", "xp"]) || !validTime(item)) return false;
    const mission = [iceEcho, dailyFile].find(({ id }) => id === item.missionId);
    if (!mission || mission.availability !== "open" || item.targetId !== mission.targetId
      || item.xp !== mission.rewardXp || key !== rewardKey(mission, item.localDate)) return false;
  }
  return Object.hasOwn(rewards, rewardKey(iceEcho)) === (sampledStationIds.length === iceEcho.stationIds.length);
}

export function createStorage(getArea = () => window.localStorage) {
  function read() {
    let raw;
    try {
      raw = getArea().getItem(storageKey);
    } catch {
      return { status: "unavailable" };
    }
    if (raw === null) return { status: "missing" };
    try {
      const snapshot = JSON.parse(raw);
      if (record(snapshot) && Number.isInteger(snapshot.version) && snapshot.version !== 1) {
        return { status: "unsupported-version" };
      }
      return validSnapshot(snapshot) ? { status: "valid", snapshot } : { status: "invalid" };
    } catch {
      return { status: "invalid" };
    }
  }

  function save(snapshot) {
    if (!validSnapshot(snapshot)) return "invalid";
    try {
      getArea().setItem(storageKey, JSON.stringify(snapshot));
      return "saved";
    } catch (error) {
      return error.name === "QuotaExceededError" ? "quota" : "write-error";
    }
  }

  function remove() {
    try {
      getArea().removeItem(storageKey);
      return "removed";
    } catch {
      return "remove-error";
    }
  }

  function listen(refresh) {
    window.addEventListener("storage", (event) => {
      if (event.key !== storageKey && event.key !== null) return;
      try {
        if (event.storageArea !== getArea()) return;
      } catch {
        refresh();
        return;
      }
      refresh(event.key === null || event.newValue === null);
    });
  }

  return { read, save, remove, listen };
}
