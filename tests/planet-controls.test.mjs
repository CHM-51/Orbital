import test from "node:test";
import assert from "node:assert/strict";
import { createPlanetControls } from "../js/three/planet-controls.js";
import { createPlanetInstance } from "../js/three/planet-scene.js";
import { Texture, TextureLoader } from "../js/vendor/three/r187/three.module.js";

function setup(t, reduced = false) {
  const events = new AbortController();
  const motion = Object.assign(new EventTarget(), { matches: reduced });
  const canvas = Object.assign(new EventTarget(), {
    clientWidth: 800, clientHeight: 400,
    classList: new Set(),
    setPointerCapture(id) { this.capture = id; },
    hasPointerCapture(id) { return this.capture === id; },
    releasePointerCapture() { this.capture = null; },
  });
  canvas.classList.remove = canvas.classList.delete;
  const planet = { group: { rotation: { x: 0, y: 0 } }, spin: 0,
    rotate(seconds, autoSeconds) { this.spin += autoSeconds; } };
  const redraw = t.mock.fn();
  const controls = createPlanetControls(canvas, planet, motion, redraw, events.signal);
  function pointer(type, x, y, time, extra = {}) {
    const event = Object.assign(new Event(type), {
      pointerId: 1, button: 0, pointerType: "mouse", isPrimary: true,
      clientX: x, clientY: y, ...extra,
    });
    Object.defineProperty(event, "timeStamp", { value: time });
    canvas.dispatchEvent(event);
  }
  t.after(() => events.abort());
  return { canvas, motion, planet, rotation: planet.group.rotation, pointer, redraw, events, ...controls };
}

test("orbit suspension releases capture, cancels inertia and ignores drag until resumed", (t) => {
  const { pointer, rotation, canvas, suspend, update } = setup(t);
  pointer("pointerdown", 0, 0, 0);
  pointer("pointermove", 50, 0, 20);
  suspend(true);
  const yaw = rotation.y;
  assert.equal(canvas.capture, null);
  pointer("pointerdown", 0, 0, 30);
  pointer("pointermove", 80, 0, 50);
  update(0.5);
  assert.equal(rotation.y, yaw);
  suspend(false);
  pointer("pointerdown", 0, 0, 80);
  pointer("pointermove", 40, 0, 100);
  assert.ok(rotation.y > yaw);
});

test("drag captures input, allows multiple turns and clamps both poles", (t) => {
  const { canvas, rotation, pointer, update, planet } = setup(t);
  pointer("pointerdown", 0, 0, 0);
  assert.equal(canvas.capture, 1);
  pointer("pointermove", 1000, 400, 50);
  assert.ok(rotation.y > Math.PI * 2);
  assert.equal(rotation.x, 35 * Math.PI / 180);
  pointer("pointermove", 900, -400, 80);
  assert.equal(rotation.x, -35 * Math.PI / 180);
  update(1);
  assert.equal(planet.spin, 0);
  const held = rotation.y;
  pointer("pointerup", 900, -400, 1080);
  update(1);
  assert.equal(rotation.y, held);
  assert.equal(canvas.capture, null);
});

test("bounded inertia is frame-rate independent and a new press interrupts it", (t) => {
  function run(fps) {
    const { rotation, pointer, update } = setup(t);
    pointer("pointerdown", 0, 0, 0);
    pointer("pointermove", 300, 0, 10);
    pointer("pointerup", 300, 0, 12);
    const origin = rotation.y;
    for (let i = 0; i < fps / 2; i++) update(1 / fps);
    const coast = rotation.y - origin;
    assert.ok(coast > 0 && coast < 4 / 5);
    pointer("pointerdown", 300, 0, 512);
    update(1);
    assert.equal(rotation.y - origin, coast);
    return coast;
  }
  assert.ok(Math.abs(run(30) - run(120)) < 1e-10);
});

test("spin waits three seconds, ramps for 1.5 seconds and keeps the dragged angle", (t) => {
  const { rotation, pointer, update, planet } = setup(t);
  pointer("pointerdown", 0, 0, 0);
  pointer("pointermove", 200, 0, 50);
  pointer("pointerup", 200, 0, 51);
  update(1.5);
  const restingAngle = rotation.y;
  update(1.5);
  assert.equal(planet.spin, 0);
  update(0.75);
  assert.ok(planet.spin > 0 && planet.spin < 0.375);
  update(0.75);
  assert.equal(planet.spin, 0.75);
  update(1);
  assert.equal(planet.spin, 1.75);
  assert.equal(rotation.y, restingAngle);
});

for (const type of ["pointercancel", "lostpointercapture", "second touch", "abort"]) {
  test(type + " cancels the gesture without inertia", (t) => {
    const { pointer, rotation, update, events, canvas } = setup(t);
    pointer("pointerdown", 0, 0, 0, { pointerType: "touch" });
    pointer("pointermove", 100, 0, 30);
    const last = rotation.y;
    if (type === "abort") events.abort();
    else if (type === "second touch") pointer("pointerdown", 200, 0, 31, { isPrimary: false, pointerId: 2 });
    else pointer(type, 100, 0, 31);
    pointer("pointermove", 140, 0, 32);
    update(1);
    assert.equal(rotation.y, last);
    assert.equal(canvas.capture, null);
    assert.equal(canvas.classList.size, 0);
  });
}

test("reduced motion redraws manual input only and leaves vertical touch to scrolling", (t) => {
  const { pointer, redraw, rotation, update, planet } = setup(t, true);
  pointer("pointerdown", 0, 0, 0, { pointerType: "touch" });
  pointer("pointermove", 1, 40, 15);
  assert.equal(redraw.mock.callCount(), 0);
  pointer("pointerdown", 0, 0, 100, { pointerType: "touch" });
  pointer("pointermove", 100, 1, 120);
  pointer("pointerup", 100, 1, 121);
  const last = rotation.y;
  update(6);
  assert.equal(redraw.mock.callCount(), 1);
  assert.equal(rotation.y, last);
  assert.equal(planet.spin, 0);
});

test("surface and clouds retain their periods and relative drift during a hold", async (t) => {
  t.mock.method(TextureLoader.prototype, "loadAsync", async () => new Texture());
  const { planet, atmosphere } = createPlanetInstance();
  t.after(() => { planet.dispose(); atmosphere?.dispose(); });
  planet.load(() => {}, assert.fail);
  await new Promise(setImmediate);
  const surface = planet.group.children.find((mesh) => mesh.material.map);
  const clouds = planet.group.children.find((mesh) => mesh.material.alphaMap);
  const start = surface.rotation.y;
  planet.rotate(1, 0);
  assert.equal(surface.rotation.y, start);
  const drift = clouds.rotation.y;
  assert.ok(Math.abs(drift - 2 * Math.PI / 1080) < 1e-10);
  planet.rotate(1);
  assert.ok(Math.abs(surface.rotation.y - start - 2 * Math.PI / 120) < 1e-10);
  assert.ok(Math.abs(clouds.rotation.y - drift - 2 * Math.PI / 108) < 1e-10);
});
