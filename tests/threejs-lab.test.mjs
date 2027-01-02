import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";

const defaultImage = "assets/images/planets/hero-nova-07.webp";
const elysiaImage = "assets/images/planets/planet-elysia.webp";

test("Lab HTML has one visible fallback before JavaScript runs", async () => {
  const html = await readFile(new URL("../threejs-lab.html", import.meta.url), "utf8");
  const images = html.replace(/<noscript>.*?<\/noscript>/gs, "").match(/<img\b[^>]*>/g);
  assert.equal(images?.length, 1);
  assert.ok(images[0].includes(`src="${defaultImage}"`));
  assert.doesNotMatch(images[0], /\bhidden\b/);
});

async function openLab(t, search, blocked = "", history) {
  const requests = [];
  const image = {
    hidden: false,
    alt: "冰穹星",
    getAttribute: () => requests.at(-1) ?? defaultImage,
    set src(value) { requests.push(value); },
  };
  const stage = { dataset: {}, querySelector: (selector) => selector === "img" ? image : null };
  const document = {
    querySelector: () => stage,
    createElement: () => ({ setAttribute() {}, getContext: () => null }),
  };
  const globals = { document, location: { search }, window: new EventTarget() };
  if (history) {
    globals.history = history;
    globals.location.href = "https://example.test/threejs-lab.html" + search;
  }
  for (const [key, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    });
  }

  // 每次以獨立模組網址執行入口，避免 Node 的模組快取掩蓋失敗情境。
  const key = encodeURIComponent(t.name);
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (blocked && specifier.endsWith(blocked)) throw new Error(blocked);
      if (history && specifier.endsWith("planet-renderer.js")) {
        const source = "export function mountPlanet(stage, image, config, debug, activate) { stage.activate = activate; }";
        return { url: "data:text/javascript," + encodeURIComponent(source), shortCircuit: true };
      }
      const result = nextResolve(specifier, context);
      if (specifier.endsWith("planet-selection.js")) result.url += `?test=${key}`;
      return result;
    },
  });
  t.after(() => hooks.deregister());
  const warn = t.mock.method(console, "warn", () => {});
  await import(`../js/three/threejs-lab.js?test=${key}`);
  return { image, requests, warn, stage };
}

test("history failure keeps the selected planet and the next switch can update the URL", async (t) => {
  const error = new DOMException("blocked", "SecurityError");
  const replaceState = t.mock.fn();
  replaceState.mock.mockImplementationOnce(() => { throw error; });
  const { stage, warn, requests } = await openLab(t, "?planet=nova-07&debug=1", "", { replaceState });
  stage.activate({ id: "elysia", status: "ready" });
  assert.equal(warn.mock.calls[0].arguments[1], error);
  assert.equal(stage.dataset.planetId, "elysia");
  assert.equal(requests.at(-1), elysiaImage);
  stage.activate({ id: "veran", status: "ready" });
  assert.equal(stage.dataset.planetId, "veran");
  assert.equal(replaceState.mock.calls[1].arguments[2].search, "?planet=veran&debug=1");
});

for (const file of ["planet-selection.js", "planet-catalog.json", "planet-configs.js", "planet-renderer.js"]) {
  test(`failure loading ${file} retains the original image`, async (t) => {
    const { image, requests, warn } = await openLab(t, "?planet=elysia", file);
    assert.equal(warn.mock.calls[0].arguments[1].message, file);
    assert.equal(image.hidden, false);
    assert.deepEqual(requests, []);
  });
}

test("default Lab does not request the HTML image twice", async (t) => {
  const { requests, stage } = await openLab(t, "");
  assert.equal(stage.dataset.planetId, "nova-07");
  assert.deepEqual(requests, []);
});

for (const search of ["", "?debug=0", "?debug=true", "?debug=1"]) {
  test(`Lab only imports the monitor with debug=1 (query "${search}")`, async (t) => {
    const { warn } = await openLab(t, search, "planet-debug.js");
    assert.equal(warn.mock.callCount(), search === "?debug=1" ? 1 : 0);
    if (search === "?debug=1") assert.equal(warn.mock.calls[0].arguments[1].message, "planet-debug.js");
  });
}

test("VERAN uses its catalog fallback without WebGL and restores the default on image failure", async (t) => {
  const { image, requests, stage } = await openLab(t, "?planet=veran");
  assert.equal(stage.dataset.planetId, "veran");
  assert.equal(stage.dataset.planetStatus, "ready");
  assert.equal(document.title, "VERAN 維珊星 星球測試｜ORBITAL");
  assert.match(image.alt, /VERAN/);
  assert.equal(image.hidden, false);
  assert.deepEqual(requests, ["assets/images/planets/planet-veran.webp"]);
  image.onerror();
  assert.equal(requests.at(-1), defaultImage);
});

test("without WebGL the same image shows ELYSIA and recovers if its file fails", async (t) => {
  const { image, requests, stage } = await openLab(t, "?planet=elysia");
  assert.equal(stage.dataset.planetId, "elysia");
  assert.equal(image.hidden, false);
  assert.deepEqual(requests, [elysiaImage]);
  image.onerror();
  assert.deepEqual(requests, [elysiaImage, defaultImage]);
  assert.equal(image.onerror, null);
  assert.equal(image.alt, "冰穹星");
});
