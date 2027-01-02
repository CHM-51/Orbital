import test from "node:test";
import assert from "node:assert/strict";
import { planets } from "../js/data/planets.js";
import { initPlanetFilter } from "../js/modules/planet-filter.js";

// 以原三張靜態卡片驗證逾時後的正式篩選器，不依賴瀏覽器或網路。
function setupArchive(t) {
  const search = new EventTarget();
  const clear = new EventTarget();
  const system = Object.assign(new EventTarget(), { value: "", options: [], add(option) {
    this.options.push(option);
  } });
  const buttons = ["all", "ice-ocean", "volcanic", "rocky"].map((filterType) =>
    Object.assign(new EventTarget(), { dataset: { filterType }, setAttribute() {} }));
  const cards = planets.map(({ id }) => ({ dataset: { planetId: id } }));
  const images = cards.map(() => Object.assign(new EventTarget(), {
    replaceWith(node) { this.replacement = node; },
  }));
  const grid = {
    children: cards,
    querySelectorAll: (selector) => selector === ".planet-card__image" ? images : cards,
  };
  const count = {};
  const empty = {};
  const elements = {
    'input[type="search"]': search,
    ".archive-index__grid": grid,
    ".archive-system": system,
    ".archive-index__count": count,
    ".archive-index__empty": empty,
    ".archive-index__clear": clear,
  };
  const attributes = new Set();
  const archive = {
    querySelector: (selector) => elements[selector],
    querySelectorAll: () => buttons,
    matches: (selector) => [...attributes].some((name) => selector.includes(`[${name}]`)),
    setAttribute: (name) => attributes.add(name),
    removeAttribute: (name) => attributes.delete(name),
  };
  const location = new URL("https://example.org/Orbital/planets.html?x=1&planet=elysia#archive-index");
  const document = { querySelector: () => archive, createElement: () => ({}) };
  search.focus = () => { document.activeElement = search; };
  const history = { replaceState(_, title, url) { location.href = url.href; } };
  for (const [key, value] of Object.entries({ document, location, history, Option: class {} })) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else delete globalThis[key];
    });
  }
  return { search, clear, system, buttons, cards, images, count, empty, document, location };
}

test("timeout keeps preset, clear, combined filters and image errors isolated across repeated init", async (t) => {
  const { search, clear, system, buttons, cards, images, count, empty, document, location } = setupArchive(t);
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const started = Promise.withResolvers();
  const late = Promise.withResolvers();
  const fetcher = t.mock.method(globalThis, "fetch", () => {
    started.resolve();
    return late.promise;
  });
  const bind = t.mock.method(search, "addEventListener");
  const pending = initPlanetFilter();
  await started.promise;
  await initPlanetFilter();
  t.mock.timers.tick(5000);
  await pending;
  await initPlanetFilter();
  assert.equal(fetcher.mock.callCount(), 1);
  assert.equal(bind.mock.callCount(), 1);
  assert.equal(system.options.length, 3);
  assert.equal(search.disabled, false);
  assert.equal(search.value, "ELYSIA");
  const visible = () => cards.filter((card) => !card.hidden).map((card) => card.dataset.planetId);
  assert.deepEqual(visible(), ["elysia"]);
  clear.dispatchEvent(new Event("click"));
  assert.equal(location.search + location.hash, "?x=1#archive-index");
  assert.equal(document.activeElement, search);
  assert.equal(visible().length, 3);

  search.value = "  VeRaN ";
  search.dispatchEvent(new Event("input"));
  buttons[3].dispatchEvent(new Event("click"));
  system.value = "umbra";
  system.dispatchEvent(new Event("change"));
  assert.equal(empty.hidden, false);
  system.value = "amber";
  system.dispatchEvent(new Event("change"));
  assert.deepEqual(visible(), ["veran"]);
  buttons[1].dispatchEvent(new Event("click"));
  assert.equal(count.textContent, "共 0 筆檔案");
  clear.dispatchEvent(new Event("click"));
  assert.equal(system.value, "");
  assert.equal(search.value, "");
  images[1].dispatchEvent(new Event("error"));
  assert.deepEqual(images.map((image) => Boolean(image.replacement)), [false, true, false]);
  const json = t.mock.fn();
  late.resolve({ ok: true, json });
  await new Promise(setImmediate);
  assert.equal(json.mock.callCount(), 0);
  assert.equal(visible().length, 3);
});
