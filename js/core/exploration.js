import { species } from "../data/species.js";

// 只在本份文件的生命週期內保留。對外提供副本，不暴露可修改的 Set。
const observed = new Set();
const favorites = new Set();
const listeners = new Set();

export function getSnapshot() {
  return Object.freeze({
    observedSpeciesIds: Object.freeze([...observed]),
    favoriteSpeciesIds: Object.freeze([...favorites]),
  });
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function dispatch(action) {
  if (!species.some((item) => item.id === action?.speciesId)) return;
  const { type, speciesId, selected } = action;
  if (type === "observeSpecies") {
    if (observed.has(speciesId)) return;
    observed.add(speciesId);
  } else if (type === "setFavorite") {
    if (typeof selected !== "boolean" || favorites.has(speciesId) === selected) return;
    if (selected) favorites.add(speciesId);
    else favorites.delete(speciesId);
  } else {
    return;
  }

  const snapshot = getSnapshot();
  for (const listener of listeners) listener(snapshot);
}
