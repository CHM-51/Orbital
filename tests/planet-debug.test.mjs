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
  const monitor = createPlanetDebug(stage, config, now);
  const timing = monitor.track(config);
  const debug = { ...monitor, textureSettled: timing.textureSettled };
  let mounted = false;
  const renderer = {
    domElement: { width: 585, height: 1266 },
    getPixelRatio: () => 1.5,
    info: {
      render: { calls: 4, triangles: 32000 },
      memory: { geometries: 4, textures: 2 },
      programs: [{}, {}],
    },
  };
  function frame(elapsed, reduced = false, animation) {
    now += elapsed;
    if (!mounted) {
      debug.setSwitch("idle", { timing, config }, null, 0);
      mounted = true;
    }
    debug.record(renderer, reduced, animation);
    return panel.textContent;
  }
  return { panel, debug, frame, current: { timing, config }, renderer };
}

test("transition reports the frame totals and updates progress between FPS samples", (t) => {
  const { debug, frame, renderer, current } = setup(t);
  frame(20);
  const next = { config: { id: "elysia" }, timing: { start: 100 } };
  debug.setSwitch("transitioning", current, next, 0);
  renderer.info.render = { calls: 8, triangles: 129536 };
  const text = frame(20, false, { progress: 0.5, direction: -1 });
  assert.match(text, /Draw Calls +8\nTriangles +129536/);
  assert.match(text, /Transition Progress +50%\nTransition Duration +1600 ms\nTransition Direction +Left/);
  assert.match(frame(20, false, { progress: 0.6, direction: -1 }), /Transition Progress +60%/);
});

test("debug keeps the current ID during load and excludes hidden wait from switch load time", (t) => {
  const { panel, debug, frame, current } = setup(t);
  frame(30);
  const config = { id: "elysia", textures: { baseColor: "base" } };
  const next = { config, timing: debug.track(config) };
  debug.setSwitch("loading", current, next, 0);
  assert.match(panel.textContent, /Current Planet +veran\nTarget Planet +elysia/);
  assert.match(panel.textContent, /Active Planet Instances +2/);
  frame(75);
  next.timing.textureSettled(true);
  debug.setSwitch("transitioning", current, next, 0);
  frame(5000);
  debug.setSwitch("idle", next, null, 1);
  const text = frame(0);
  assert.match(text, /Switch State +idle\nActive Planet Instances +1/);
  assert.match(text, /Switch Count +1\nLast Switch Load Time +75 ms\nPlanet ID +elysia/);
  assert.match(text, /全部貼圖 +75 ms/);
});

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
