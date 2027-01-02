import test from "node:test";
import assert from "node:assert/strict";
import { Texture, TextureLoader } from "../js/vendor/three/r187/three.module.js";
import { getPlanetConfig } from "../js/three/planet-configs.js";
import { createPlanetScene } from "../js/three/planet-scene.js";
import { createPlanetSwitcher } from "../js/three/planet-switcher.js";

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
  const manager = createPlanetSwitcher({ requestDraw, activate, onFailure });
  t.after(manager.dispose);
  manager.select(getPlanetConfig());
  await settle();
  assert.equal(manager.state, "transitioning");
  assert.ok(manager.present(world.select));
  return { manager, world, load, textures, pending, onFailure, requestDraw };
}

test("activation exception releases the previous instance and allows the next switch", async (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const error = new Error("activation failed");
  const { manager, world, textures } = await setup(t, ({ config }) => {
    if (config.id === "elysia") throw error;
  });
  const release = t.mock.method(manager.current, "dispose");
  manager.step(1);
  await settle();
  assert.ok(manager.present(world.select));
  assert.equal(warn.mock.calls[0].arguments[1], error);
  assert.equal(release.mock.callCount(), 1);
  assert.equal(manager.state, "idle");
  assert.equal(manager.current.config.id, "elysia");
  assert.equal(textures.size, 5);
  manager.step(1);
  await settle();
  assert.ok(manager.present(world.select));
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
    assert.ok(manager.present(world.select));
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
  manager.present(world.select);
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
  assert.ok(manager.present(world.select));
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
