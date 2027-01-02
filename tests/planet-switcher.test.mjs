import test from "node:test";
import assert from "node:assert/strict";
import { Texture, TextureLoader } from "../js/vendor/three/r187/three.module.js";
import { getPlanetConfig } from "../js/three/planet-configs.js";
import { createPlanetScene } from "../js/three/planet-scene.js";
import { createPlanetSwitcher } from "../js/three/planet-switcher.js";
import { placeOnOrbit } from "../js/three/planet-transition.js";

const settle = () => new Promise(setImmediate);

async function setup(t, activate = () => {}) {
  const textures = new Set();
  const pending = new Map();
  const load = t.mock.method(TextureLoader.prototype, "loadAsync", async (url) => {
    const delayed = pending.get(url.split("/").slice(-2).join("/"));
    if (delayed) await delayed.promise;
    const texture = new Texture();
    textures.add(texture);
    texture.addEventListener("dispose", () => textures.delete(texture));
    return texture;
  });
  const world = createPlanetScene();
  const onFailure = t.mock.fn();
  const requestDraw = t.mock.fn();
  const suspend = t.mock.fn();
  const manager = createPlanetSwitcher({ requestDraw, activate, onFailure, suspend });
  t.after(manager.dispose);
  manager.select(getPlanetConfig());
  await settle();
  assert.equal(manager.state, "transitioning");
  assert.ok(manager.present(world.select, 0, true));
  return { manager, world, load, textures, pending, onFailure, requestDraw, suspend };
}

test("two passes, paused delta, resize, last queued direction and disposal before next load", async (t) => {
  const { manager, world, load, textures, suspend } = await setup(t);
  const old = manager.current;
  const originalMaps = [...textures];
  world.resize(1440, 1024);
  const render = (instance, clear, k, side) => {
    world.select(instance);
    if (side) placeOnOrbit(instance, world.camera, world.camera.aspect < 1, k, side);
  };
  manager.step(1);
  await settle();
  const trial = t.mock.fn(render);
  manager.present(trial, 3);
  assert.equal(manager.animation.progress, 0);
  assert.deepEqual(trial.mock.calls.map(({ arguments: args }) => args.slice(1)), [[true, 0, -1], [false, 1, 1]]);
  const incoming = trial.mock.calls[1].arguments[0];
  for (const mesh of incoming.planet.group.children) assert.equal(mesh.material.opacity, 0);
  manager.present(render, 0.8);
  assert.equal(manager.animation.progress, 0.5);
  assert.equal(manager.current, old);
  const x = old.root.position.x;
  world.resize(390, 844);
  manager.present(render, 0);
  assert.equal(manager.animation.progress, 0.5);
  assert.notEqual(old.root.position.x, x);
  manager.step(1);
  manager.step(1);
  manager.step(-1);
  assert.equal(load.mock.callCount(), 9);
  assert.equal(textures.size, 9);
  manager.present(render, 0.8);
  assert.ok(originalMaps.every((map) => !textures.has(map)));
  assert.equal(textures.size, 9); // ELYSIA 與剛開始載入的 VERAN。
  assert.equal(manager.current, incoming);
  assert.equal(manager.state, "loading");
  assert.deepEqual(suspend.mock.calls.map((call) => call.arguments[0]), [true, false]);
  await settle();
  manager.present(render, 0);
  assert.equal(manager.animation.direction, -1);
  manager.present(render, 1.6);
  assert.equal(manager.current.config.id, "veran");
  assert.equal(manager.state, "idle");
  assert.equal(textures.size, 4);
  assert.equal(manager.current.root.position.length(), 0);
});

test("mid-flight render failure restores the original orbit, opacity and controls", async (t) => {
  const { manager, world, textures, suspend } = await setup(t);
  const old = manager.current;
  world.resize(1440, 1024);
  manager.step(-1);
  await settle();
  manager.present(world.select);
  assert.equal(manager.present((instance, clear, k, side) => {
    if (!clear) throw new Error("second pass");
    placeOnOrbit(instance, world.camera, false, k, side);
  }, 1.5), false);
  assert.equal(manager.current, old);
  assert.equal(old.root.position.length(), 0);
  assert.equal(old.root.scale.x, 1);
  for (const mesh of old.planet.group.children) {
    assert.equal(mesh.material.opacity, mesh.material.map ? 1 : old.config.cloudOpacity);
  }
  assert.equal(manager.animation, null);
  assert.equal(manager.state, "idle");
  assert.equal(suspend.mock.calls.at(-1).arguments[0], false);
  assert.equal(textures.size, 4);
});

test("reduced motion skips movement and can finish a running transition", async (t) => {
  const { manager, world, textures } = await setup(t);
  manager.step(1);
  await settle();
  const render = t.mock.fn(world.select);
  manager.present(render, 0, true);
  assert.equal(render.mock.callCount(), 1);
  assert.equal(manager.animation, null);
  manager.step(1);
  await settle();
  manager.present(render);
  manager.present(render, 0.5);
  manager.present(render, 0, true);
  assert.equal(manager.state, "idle");
  assert.equal(manager.current.root.position.length(), 0);
  assert.equal(textures.size, 4);
});

test("activation exception releases the previous instance and allows the next switch", async (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const error = new Error("activation failed");
  const { manager, world, textures } = await setup(t, ({ config }) => {
    if (config.id === "elysia") throw error;
  });
  const release = t.mock.method(manager.current, "dispose");
  manager.step(1);
  await settle();
  assert.ok(manager.present(world.select, 0, true));
  assert.equal(warn.mock.calls[0].arguments[1], error);
  assert.equal(release.mock.callCount(), 1);
  assert.equal(manager.state, "idle");
  assert.equal(manager.current.config.id, "elysia");
  assert.equal(textures.size, 5);
  manager.step(1);
  await settle();
  assert.ok(manager.present(world.select, 0, true));
  assert.equal(manager.current.config.id, "veran");
  assert.equal(textures.size, 4);
  manager.dispose();
  assert.equal(textures.size, 0);
});

test("30 cyclic switches keep one root, lighting rig, scene and camera and release old resources", async (t) => {
  const { manager, world, textures, load } = await setup(t);
  const { scene, camera } = world;
  manager.select(getPlanetConfig());
  assert.equal(load.mock.callCount(), 4);
  for (let i = 0; i < 30; i++) {
    const old = manager.current;
    const released = t.mock.fn();
    old.root.traverse((node) => {
      if (!node.isMesh) return;
      node.geometry.addEventListener("dispose", released);
      node.material.addEventListener("dispose", released);
    });
    manager.step(1);
    const id = ["elysia", "veran", "nova-07"][i % 3];
    const requests = load.mock.callCount();
    manager.select(getPlanetConfig(id));
    assert.equal(load.mock.callCount(), requests);
    assert.equal(manager.state, "loading");
    assert.equal(old.root.parent, scene);
    await settle();
    assert.ok(manager.present(world.select, 0, true));
    assert.equal(manager.state, "idle");
    assert.equal(manager.current.config.id, id);
    assert.equal(released.mock.callCount(), 8);
    assert.equal(textures.size, id === "elysia" ? 5 : 4);
    assert.equal(world.scene, scene);
    assert.equal(world.camera, camera);
    const { root, atmosphere, planet, lights } = manager.current;
    assert.deepEqual(scene.children, [root, ...lights]);
    assert.equal(planet.group.parent, root);
    for (const shell of atmosphere.shells) assert.equal(shell.parent, root);
  }
  manager.step(-1);
  await settle();
  manager.present(world.select, 0, true);
  assert.equal(manager.current.config.id, "veran");
  manager.dispose();
  assert.equal(scene.children.length, 0);
  assert.equal(textures.size, 0);
});

test("last selection wins, including cancellation back to current during load", async (t) => {
  const { manager, world, pending, textures, requestDraw } = await setup(t);
  const late = Promise.withResolvers();
  pending.set("elysia/base-color.png", late);
  manager.step(1);
  manager.step(-1);
  assert.equal(manager.state, "idle");
  manager.step(1);
  manager.step(1);
  await settle();
  assert.ok(manager.present(world.select, 0, true));
  const draws = requestDraw.mock.callCount();
  late.resolve();
  await settle();
  assert.equal(requestDraw.mock.callCount(), draws);
  assert.equal(manager.current.config.id, "veran");
  assert.equal(textures.size, 4);
});

test("base failure and trial render failure retain the old planet", async (t) => {
  const { manager, world, pending, textures, onFailure } = await setup(t);
  const old = manager.current;
  const missing = Promise.withResolvers();
  pending.set("elysia/base-color.png", missing);
  manager.step(1);
  missing.reject(new Error("missing"));
  await settle();
  assert.equal(manager.current, old);
  assert.equal(manager.state, "idle");
  manager.step(-1);
  await settle();
  assert.equal(manager.present((next) => {
    world.select(next);
    throw new Error("render");
  }), false);
  world.select(manager.current);
  assert.equal(old.root.parent, world.scene);
  assert.equal(manager.current, old);
  assert.equal(onFailure.mock.callCount(), 2);
  assert.equal(textures.size, 4);
});

test("disposing during a switch discards even the last returning map", async (t) => {
  const { manager, pending, textures, requestDraw } = await setup(t);
  const late = Promise.withResolvers();
  pending.set("elysia/emissive.png", late);
  manager.step(1);
  await settle();
  assert.equal(manager.state, "loading");
  manager.dispose();
  const before = requestDraw.mock.callCount();
  late.resolve();
  manager.step(1);
  await settle();
  assert.equal(manager.state, "disposed");
  assert.equal(manager.current, null);
  assert.equal(requestDraw.mock.callCount(), before);
  assert.equal(textures.size, 0);
});

test("disposal clears the active orbit and never starts a queued third planet", async (t) => {
  const { manager, load, world, textures } = await setup(t);
  manager.step(1);
  await settle();
  manager.present(world.select);
  manager.step(1);
  manager.dispose();
  assert.equal(manager.present(world.select, 2), false);
  assert.equal(manager.animation, null);
  assert.equal(manager.state, "disposed");
  assert.equal(load.mock.callCount(), 9);
  assert.equal(textures.size, 0);
});
