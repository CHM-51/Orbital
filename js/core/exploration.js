import { species } from "../data/species.js";
import { dailyFile, iceEcho } from "../data/missions.js";

export function localDate(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function rewardKey(mission, date) {
  return mission.repeat === "daily" ? `daily:${mission.id}:${date}` : `mission:${mission.id}`;
}

function freezeSnapshot(state) {
  const rewards = {};
  for (const [id, record] of Object.entries(state.rewards)) {
    rewards[id] = Object.freeze({ ...record });
  }
  return Object.freeze({
    version: 1,
    observedSpeciesIds: Object.freeze([...state.observedSpeciesIds]),
    favoriteSpeciesIds: Object.freeze([...state.favoriteSpeciesIds]),
    sampledStationIds: Object.freeze([...state.sampledStationIds]),
    rewards: Object.freeze(rewards),
  });
}

// F 版由儲存模組提供已驗證的初始值。測試可建立獨立實例並注入時鐘。
export function createExploration({ initial, now = () => new Date() } = {}) {
  let snapshot = freezeSnapshot(initial ?? {
    observedSpeciesIds: [], favoriteSpeciesIds: [], sampledStationIds: [], rewards: {},
  });
  const listeners = new Set();

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function result(status, reason, newRewardIds = []) {
    return { status, reason, snapshot, newRewardIds };
  }

  // 在同一份候選快照內合併站點與獎勵。F 版可在發布前接入保存。
  function commit(changes, mission) {
    const newRewardIds = [];
    if (mission) {
      const time = now();
      const date = localDate(time);
      const id = rewardKey(mission, date);
      if (!Object.hasOwn(snapshot.rewards, id)) {
        const record = {
          missionId: mission.id, targetId: mission.targetId,
          localDate: date, completedAt: time.toISOString(), xp: mission.rewardXp,
        };
        changes.rewards = { ...snapshot.rewards, [id]: record };
        newRewardIds.push(id);
      }
    }
    if (!Object.keys(changes).length) return result("unchanged", "already-rewarded");

    snapshot = freezeSnapshot({ ...snapshot, ...changes });
    const outcome = result("updated", "committed", newRewardIds);
    for (const listener of listeners) listener(outcome.snapshot);
    return outcome;
  }

  function dispatch(action) {
    if (!action || typeof action !== "object" || Array.isArray(action)) {
      return result("rejected", "invalid-action");
    }
    const { type, speciesId, selected, stationId, planetId } = action;
    if (type === "sampleStation") {
      if (iceEcho.availability !== "open" || !iceEcho.stationIds.includes(stationId)) {
        return result("rejected", "invalid-station");
      }
      if (snapshot.sampledStationIds.includes(stationId)) return result("unchanged", "already-sampled");
      const sampledStationIds = [...snapshot.sampledStationIds, stationId];
      const complete = iceEcho.stationIds.every((id) => sampledStationIds.includes(id));
      return commit({ sampledStationIds }, complete ? iceEcho : null);
    }

    if (type === "visitDetail") {
      if (dailyFile.availability !== "open" || planetId !== dailyFile.targetId) {
        return result("rejected", "invalid-detail");
      }
      return commit({}, dailyFile);
    }

    if (type !== "observeSpecies" && type !== "setFavorite") {
      return result("rejected", "unknown-action");
    }
    if (!species.some((item) => item.id === speciesId)) return result("rejected", "invalid-species");
    if (type === "setFavorite" && typeof selected !== "boolean") {
      return result("rejected", "invalid-selection");
    }
    const field = type === "observeSpecies" ? "observedSpeciesIds" : "favoriteSpeciesIds";
    const ids = new Set(snapshot[field]);
    const include = type === "observeSpecies" || selected;
    if (ids.has(speciesId) === include) return result("unchanged", "same-selection");
    if (include) ids.add(speciesId);
    else ids.delete(speciesId);
    return commit({ [field]: [...ids] });
  }

  return { getSnapshot: () => snapshot, dispatch, subscribe };
}

export const { getSnapshot, dispatch, subscribe } = createExploration();
