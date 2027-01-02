import test from "node:test";
import assert from "node:assert/strict";
import { createPlanetScene, createPlanetInstance } from "../js/three/planet-scene.js";
import { createTransition, placeOnOrbit } from "../js/three/planet-transition.js";

function close(value, expected) {
  assert.ok(Math.abs(value - expected) < 1e-8, `${value} != ${expected}`);
}

function body(t) {
  const instance = createPlanetInstance();
  t.after(instance.dispose);
  return instance;
}

test("smooth orbital projection mirrors both axes and keeps the midpoint on resize", (t) => {
  const { camera, resize } = createPlanetScene();
  const a = body(t);
  const b = body(t);
  const animation = createTransition(1);
  animation.advance(0.8, a, b);
  for (const [w, h] of [[1920, 1080], [1440, 1024], [768, 1024], [390, 844], [375, 667]]) {
    resize(w, h);
    const mobile = w <= 768;
    const diameter = Math.min(w, h) * 0.65;
    const focal = h / (2 * Math.tan(camera.fov * Math.PI / 360));
    const z = camera.position.z;
    for (const sign of [-1, 1]) {
      placeOnOrbit(a, camera, mobile, animation.progress, -sign);
      placeOnOrbit(b, camera, mobile, 1 - animation.progress, sign);
      const r = b.root.scale.x;
      const projection = focal * z / (z * z - r * r);
      const dx = (b.root.position.x - a.root.position.x) * projection;
      close(dx, sign * (mobile ? 0.635 * diameter : 0.452 * w));
      close(b.root.position.y * projection, sign * 0.106 * diameter);
      close(b.root.position.y, -a.root.position.y);
      close(2 * focal * r / Math.sqrt(z * z - r * r), diameter * (mobile ? 0.61 : 0.6675));
      assert.ok(a.root.position.distanceTo(b.root.position) > 2 * r);
      assert.ok(Math.abs(dx) / 2 + projection * r * 1.15 < w / 2);
    }
    close(animation.progress, 0.5);
  }
});

test("orbit endpoints restore the centered unit sphere and fade both shells", (t) => {
  const instance = body(t);
  const { camera, resize } = createPlanetScene();
  resize(1440, 1024);
  for (const k of [1, 0]) {
    placeOnOrbit(instance, camera, false, k, 1);
    for (const shell of instance.atmosphere.shells) {
      const layer = shell.material.defines.OUTER_SHELL ? "outer" : "inner";
      close(shell.material.uniforms.intensity.value, k ? 0 : instance.config.atmosphere[layer].intensity);
    }
  }
  close(instance.root.position.length(), 0);
  close(instance.root.scale.x, 1);
});

test("1600 ms and integrated rotation agree at 30, 60 and 120 FPS", () => {
  for (const fps of [30, 60, 120]) {
    function mockPlanet() {
      return { planet: { spin: 0, rotate(dt, spin) { this.spin += spin; }, updateEmission() {} } };
    }
    const a = mockPlanet();
    const b = mockPlanet();
    const animation = createTransition(-1);
    assert.equal(animation.progress, 0);
    for (let frame = 1; frame <= 1.6 * fps; frame++) {
      animation.advance(1 / fps, a, b);
      close(animation.progress, frame / (1.6 * fps));
      if (frame === 0.8 * fps) assert.ok(b.planet.spin > a.planet.spin);
    }
    assert.equal(animation.progress, 1);
    close(a.planet.spin, 1.88);
    close(b.planet.spin, 1.88);
  }
});
