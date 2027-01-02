import test from "node:test";
import assert from "node:assert/strict";
import { createPlanetDebug } from "../js/three/planet-debug.js";

function setup(t) {
  const panel = { setAttribute() {}, remove: t.mock.fn() };
  globalThis.document = { createElement: () => panel };
  globalThis.window = { devicePixelRatio: 3 };
  t.after(() => {
    delete globalThis.window;
    delete globalThis.document;
  });
  let now = 100;
  t.mock.method(performance, "now", () => now);
  const stage = { append: (element) => assert.equal(element, panel) };
  const config = { id: "veran", textures: { baseColor: "base", normal: "normal", emissive: null } };
  const debug = createPlanetDebug(stage, config, now);
  const renderer = {
    domElement: { width: 585, height: 1266 },
    getPixelRatio: () => 1.5,
    info: {
      render: { calls: 4, triangles: 32000 },
      memory: { geometries: 4, textures: 2 },
      programs: [{}, {}],
    },
  };
  function frame(elapsed, reduced = false) {
    now += elapsed;
    debug.record(renderer, reduced);
    return panel.textContent;
  }
  return { panel, debug, frame };
}

test("Lab measures first frame and texture completion separately and excludes hidden time", (t) => {
  const { panel, debug, frame } = setup(t);
  debug.textureSettled(true);
  assert.match(frame(60), /全部貼圖 +載入中/);
  frame(20);
  debug.textureSettled(true);
  const initial = frame(20);
  assert.match(initial, /首次渲染 +60 ms/);
  assert.match(initial, /全部貼圖 +80 ms/);
  assert.match(initial, /Render DPR +1.5\nResolution +585 × 1266/);
  for (let i = 0; i < 49; i++) assert.equal(frame(20), initial);
  assert.match(frame(20), /FPS +50.0\nAverage FPS +50.0\nFrame Time +20.00 ms/);
  debug.pause();
  assert.match(frame(30000), /FPS +—\nAverage FPS +50.0/);
  for (let i = 0; i < 25; i++) frame(40);
  assert.match(panel.textContent, /FPS +25.0\nAverage FPS +37.7/);
  debug.dispose();
  assert.equal(panel.remove.mock.callCount(), 1);
});

test("failed maps and on-demand rendering do not report misleading times", (t) => {
  const { debug, frame } = setup(t);
  debug.textureSettled(false);
  debug.textureSettled(true);
  assert.match(frame(10, true), /全部貼圖 +載入不完整/);
  assert.match(frame(30000, true), /按需繪製\nAverage FPS +—\nFrame Time +—/);
});
