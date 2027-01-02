import test from "node:test";
import assert from "node:assert/strict";
import catalog from "../js/data/planet-catalog.json" with { type: "json" };
import {
  NoColorSpace, ReinhardToneMapping, ShaderLib, SRGBColorSpace, Texture, TextureLoader,
} from "../js/vendor/three/r187/three.module.js";
import { getPlanetConfig } from "../js/three/planet-configs.js";
import { selectLabPlanet } from "../js/three/planet-selection.js";
import { createSurfaceMaterial } from "../js/three/planet-material.js";
import { createPlanet } from "../js/three/planet-mesh.js";
import { createPlanetScene, createPlanetInstance } from "../js/three/planet-scene.js";
import { mountPlanet } from "../js/three/planet-renderer.js";

const settle = () => new Promise(setImmediate);

test("Lab URL, title, fallback and status agree without loading unselected textures", () => {
  for (const [search, id, status, image] of [
    ["", "nova-07", "ready", "hero-nova-07.webp"],
    ["?planet=nova-07", "nova-07", "ready", "hero-nova-07.webp"],
    ["?x=1&planet=elysia", "elysia", "ready", "planet-elysia.webp"],
    ["?planet=veran", "veran", "ready", "planet-veran.webp"],
    ["?planet=veila", "veila", "pending", "planet-veila.svg"],
    ["?planet=missing", "nova-07", "unknown", "hero-nova-07.webp"],
  ]) {
    const selection = selectLabPlanet(search);
    const config = getPlanetConfig(selection.requestedId);
    assert.equal(selection.id, id);
    assert.equal(config.id, id);
    assert.equal(config.status, status);
    assert.equal(selection.image, "assets/images/planets/" + image);
    assert.ok(selection.label.includes(catalog.find((row) => row.id === id).nameZh));
    assert.ok(selection.alt);
  }
});

test("ELYSIA uses its own five maps, gray-purple clouds and independent spin", async (t) => {
  const load = t.mock.method(TextureLoader.prototype, "loadAsync", async () => new Texture());
  const config = getPlanetConfig("elysia");
  assert.equal(config.shader, "volcanic");
  assert.equal(config.exposure, 1.25);
  assert.equal(config.surface.minRoughness, 0.42);
  assert.equal(config.initialY, 270 * Math.PI / 180);
  const planet = createPlanet(config);
  t.after(() => planet.dispose());
  planet.load(() => {}, assert.fail);
  await settle();
  const root = new URL("../assets/textures/elysia/", import.meta.url);
  const expected = ["base-color", "normal", "roughness", "emissive", "cloud-alpha"];
  assert.deepEqual(load.mock.calls.map((call) => call.arguments[0]).sort(),
    expected.map((name) => new URL(name + ".png", root).href).sort());
  const surface = planet.group.children.find((o) => o.material.map);
  const clouds = planet.group.children.find((o) => o.material.alphaMap);
  assert.equal(surface.material.emissiveMap.colorSpace, SRGBColorSpace);
  assert.equal(surface.material.emissive.getHex(), 0xffffff);
  assert.equal(surface.material.emissiveIntensity, 1.5);
  assert.equal(surface.material.normalScale.x, 0.45);
  assert.equal(clouds.material.color.getHex(), config.cloudColor);
  assert.equal(clouds.material.opacity, 0.28);
  planet.rotate(1);
  assert.ok(Math.abs(surface.rotation.y - config.initialY - Math.PI * 2 / 150) < 1e-10);
  assert.ok(Math.abs(clouds.rotation.y - Math.PI * 2 / 128) < 1e-10);
  planet.rotate(1, 0);
  assert.ok(Math.abs(clouds.rotation.y - Math.PI * 2 * (2 / 128 - 1 / 150)) < 1e-10);
});

test("volcanic time survives compilation, wraps at eight seconds and freezes in reduced motion", async (t) => {
  t.mock.method(TextureLoader.prototype, "loadAsync", async () => new Texture());
  const planet = createPlanet(getPlanetConfig("elysia"));
  t.after(() => planet.dispose());
  planet.load(() => {}, assert.fail);
  await settle();
  const material = planet.group.children.find((o) => o.material.map).material;
  const compile = (target) => {
    const program = { ...ShaderLib.standard, uniforms: {} };
    target.onBeforeCompile(program);
    return program;
  };
  const ice = createSurfaceMaterial(getPlanetConfig());
  t.after(() => ice.dispose());
  const program = compile(material);
  assert.notEqual(material.customProgramCacheKey(), ice.customProgramCacheKey());
  assert.doesNotMatch(compile(ice).fragmentShader, /lavaTime/);
  assert.doesNotMatch(program.fragmentShader, /iceMask/);
  assert.match(program.vertexShader, /vLavaPosition = position/);
  assert.match(program.fragmentShader, /totalEmissiveRadiance \*=/);
  const { lavaTime, lavaAmplitude, lavaFrequency } = program.uniforms;
  const version = material.version;
  assert.equal(lavaFrequency.value, Math.PI / 4);
  planet.updateEmission(3, false);
  assert.equal(lavaTime.value, 3);
  assert.equal(lavaAmplitude.value, 0.06);
  assert.equal(compile(material).uniforms.lavaTime, lavaTime);
  planet.updateEmission(2, true);
  assert.equal(lavaTime.value, 3);
  assert.equal(lavaAmplitude.value, 0);
  planet.updateEmission(6, false);
  assert.equal(lavaTime.value, 1);
  assert.equal(lavaAmplitude.value, 0.06);
  assert.equal(material.version, version);
  planet.dispose();
  planet.updateEmission(1, false);
  assert.equal(lavaTime.value, 1);
});

test("VERAN uses the shared rocky shader, warm lighting and amber atmosphere", (t) => {
  const config = getPlanetConfig("veran");
  assert.equal(config.shader, "rocky");
  assert.equal(config.label, "VERAN 維珊星");
  assert.equal(config.initialY, 240 * Math.PI / 180);
  assert.equal(config.toneMapping, ReinhardToneMapping);
  assert.equal(config.exposure, 1.15);
  const { scene, select } = createPlanetScene();
  const instance = createPlanetInstance(config);
  select(instance);
  const { planet, atmosphere } = instance;
  const material = createSurfaceMaterial(config);
  t.after(() => {
    material.dispose();
    planet.dispose();
    atmosphere.dispose();
  });
  assert.ok(material.isMeshStandardMaterial);
  assert.equal(material.roughness, 1);
  assert.equal(material.metalness, 0);
  assert.deepEqual(material.normalScale.toArray(), [0.48, 0.48]);
  const program = { ...ShaderLib.standard, uniforms: {} };
  material.onBeforeCompile(program);
  assert.equal(program.uniforms.minRoughness.value, 0.65);
  assert.match(program.fragmentShader, /latitudeEdge/);
  assert.doesNotMatch(program.fragmentShader, /iceMask|iceBrightness|lavaTime|lavaAmplitude/);
  assert.equal(material.userData.pulse, undefined);
  assert.deepEqual(scene.children.filter((o) => o.isLight).map((o) => [o.color.getHex(), o.intensity]),
    [[0xfff0d4, 2.4], [0xc48a56, 0.28], [0xe8d5bc, 0.42]]);
  assert.deepEqual(atmosphere.shells.map((o) => o.geometry.parameters.radius), [1.095, 1.018]);
});

test("VERAN requests only four textures, drifts during drag and releases its resources", async (t) => {
  const load = t.mock.method(TextureLoader.prototype, "loadAsync", async () => new Texture());
  const config = getPlanetConfig("veran");
  const planet = createPlanet(config);
  t.after(() => planet.dispose());
  planet.load(() => {}, assert.fail);
  await settle();
  const root = new URL("../assets/textures/veran/", import.meta.url);
  assert.deepEqual(load.mock.calls.map(({ arguments: [url] }) => url).sort(),
    ["base-color", "cloud-alpha", "normal", "roughness"].map((name) => new URL(name + ".png", root).href));
  const surface = planet.group.children.find((o) => o.material.map);
  const clouds = planet.group.children.find((o) => o.material.alphaMap);
  assert.equal(surface.material.emissiveMap, null);
  assert.equal(surface.material.emissive.getHex(), 0);
  assert.equal(clouds.geometry.parameters.radius, 1.012);
  assert.equal(clouds.material.color.getHex(), 0xebc58a);
  assert.equal(clouds.material.opacity, 0.32);
  const turn = 2 * Math.PI;
  planet.rotate(1);
  assert.ok(Math.abs(surface.rotation.y - config.initialY - turn / 165) < 1e-10);
  assert.ok(Math.abs(clouds.rotation.y - turn / 115) < 1e-10);
  const held = surface.rotation.y;
  planet.rotate(1, 0);
  assert.equal(surface.rotation.y, held);
  assert.ok(Math.abs(clouds.rotation.y - (2 * turn / 115 - turn / 165)) < 1e-10);

  const resources = [surface.material.map, surface.material.normalMap, surface.material.roughnessMap,
    clouds.material.alphaMap, surface.geometry, surface.material, clouds.geometry, clouds.material];
  const released = resources.map((resource) => {
    const listener = t.mock.fn();
    resource.addEventListener("dispose", listener);
    return listener;
  });
  planet.dispose();
  planet.dispose();
  assert.ok(released.every((listener) => listener.mock.callCount() === 1));
});

test("NOVA-07 and ELYSIA retain their original cloud radius", async (t) => {
  t.mock.method(TextureLoader.prototype, "loadAsync", async () => new Texture());
  for (const id of ["nova-07", "elysia"]) {
    const planet = createPlanet(getPlanetConfig(id));
    t.after(() => planet.dispose());
    planet.load(() => {}, assert.fail);
    await settle();
    const clouds = planet.group.children.find((o) => o.material.alphaMap);
    assert.equal(clouds.geometry.parameters.radius, 1.008);
  }
});

test("three planets are ready and nine pending planets allocate no canvas or textures", (t) => {
  const load = t.mock.method(TextureLoader.prototype, "loadAsync", assert.fail);
  assert.equal(catalog.length, 12);
  for (const { id } of catalog) {
    const config = getPlanetConfig(id);
    assert.equal(config.id, id);
    if (["nova-07", "elysia", "veran"].includes(id)) {
      assert.equal(config.status, "ready");
      continue;
    }
    assert.equal(config.status, "pending");
    assert.equal(config.textures, undefined);
    assert.equal(createPlanetInstance(config), null);
    assert.equal(mountPlanet(null, null, config), undefined);
  }
  assert.equal(load.mock.callCount(), 0);
});

test("unknown IDs report the requested ID and resolve to the default", () => {
  for (const id of ["unknown", "__proto__", "", null]) {
    const config = getPlanetConfig(id);
    assert.equal(config.status, "unknown");
    assert.equal(config.requestedId, id);
    assert.equal(config.id, "nova-07");
    assert.equal(config.textureRoot, getPlanetConfig().textureRoot);
  }
});

test("NOVA-07 preserves the approved appearance and periods", () => {
  const config = getPlanetConfig();
  assert.equal(config.initialY, 335 * Math.PI / 180);
  assert.deepEqual(config.rotation, { surfaceSeconds: 120, cloudSeconds: 108 });
  assert.equal(config.cloudOpacity, 0.65);
  assert.equal(config.toneMapping, ReinhardToneMapping);
  assert.equal(config.exposure, 1.3);
  assert.equal(config.surface.minRoughness, 0.56);
  assert.equal(config.surface.iceBrightness, 0.1);
  assert.equal(config.atmosphere.outer.accentStrength, 0.65);
  const { scene, select, camera, resize } = createPlanetScene();
  const instance = createPlanetInstance(config);
  select(instance);
  const { planet, atmosphere } = instance;
  assert.deepEqual(scene.children.filter((o) => o.isLight).map((o) => [o.color.getHex(), o.intensity]),
    [[0xeaf4ff, 2.5], [0x668cff, 0.32], [0xb8d4ff, 0.46]]);
  assert.deepEqual(atmosphere.shells.map((o) => o.geometry.parameters.radius), [1.08, 1.012]);
  resize(1440, 900);
  assert.ok(Math.abs(1 / (Math.sqrt(camera.position.z ** 2 - 1) * Math.tan(Math.PI / 9)) - 0.65) < 1e-10);
  planet.dispose();
  atmosphere.dispose();
});

test("shader variants isolate GLSL and uniforms while sharing polar correction", () => {
  function compile(config) {
    const material = createSurfaceMaterial(config);
    const program = { fragmentShader: ShaderLib.standard.fragmentShader, uniforms: {} };
    material.onBeforeCompile(program);
    const key = material.customProgramCacheKey();
    material.dispose();
    return { ...program, key };
  }
  const custom = getPlanetConfig();
  custom.surface.iceThreshold[0] = 0.02;
  custom.lighting.sun.position[0] = 0;
  const original = getPlanetConfig();
  assert.equal(original.lighting.sun.position[0], -5);
  const ice = compile(original);
  const otherIce = compile(custom);
  const standard = compile({ ...original, shader: "standard" });
  assert.equal(ice.key, otherIce.key);
  assert.notEqual(ice.key, standard.key);
  assert.equal(ice.uniforms.iceThreshold.value[0], 0.045);
  assert.equal(otherIce.uniforms.iceThreshold.value[0], 0.02);
  assert.match(ice.fragmentShader, /iceMask/);
  assert.doesNotMatch(standard.fragmentShader, /iceMask|iceBrightness/);
  assert.equal(standard.uniforms.iceThreshold, undefined);
  assert.match(standard.fragmentShader, /latitudeEdge/);
});

test("a base-only configuration requests one texture and respects custom rotation", async (t) => {
  const load = t.mock.method(TextureLoader.prototype, "loadAsync", async () => new Texture());
  const config = getPlanetConfig();
  config.textureRoot = "https://example.invalid/Orbital/textures/test/";
  config.textures = { baseColor: "base-color.png" };
  config.rotation.surfaceSeconds = 60;
  config.initialY = 0;
  const planet = createPlanet(config);
  t.after(() => planet.dispose());
  planet.load(() => {}, assert.fail);
  planet.load(() => {}, assert.fail);
  await settle();
  assert.equal(load.mock.callCount(), 1);
  assert.equal(load.mock.calls[0].arguments[0], config.textureRoot + "base-color.png");
  assert.equal(planet.group.children.length, 1);
  planet.rotate(15);
  assert.ok(Math.abs(planet.group.children[0].rotation.y - Math.PI / 2) < 1e-10);
  delete config.textures.baseColor;
  assert.throws(() => createPlanet(config), /底色/);
});

test("color maps use sRGB, data maps remain linear and each resource is disposed once", async (t) => {
  t.mock.method(TextureLoader.prototype, "loadAsync", async () => new Texture());
  const config = getPlanetConfig();
  config.textures.emissive = "emissive.png";
  const planet = createPlanet(config);
  planet.load(() => {}, assert.fail);
  await settle();
  const meshes = planet.group.children;
  const surface = meshes.find((o) => o.material.map).material;
  const clouds = meshes.find((o) => o.material.alphaMap).material;
  assert.equal(surface.map.colorSpace, SRGBColorSpace);
  assert.equal(surface.emissiveMap.colorSpace, SRGBColorSpace);
  assert.equal(surface.emissive.getHex(), 0xffffff);
  const maps = [surface.normalMap, surface.roughnessMap, clouds.alphaMap];
  for (const map of maps) assert.equal(map.colorSpace, NoColorSpace);
  const resources = [surface.map, surface.emissiveMap, ...maps,
    ...meshes.flatMap((mesh) => [mesh.geometry, mesh.material])];
  const dispose = t.mock.fn();
  for (const resource of resources) resource.addEventListener("dispose", dispose);
  planet.dispose();
  planet.dispose();
  assert.equal(dispose.mock.callCount(), resources.length);
  assert.equal(meshes.length, 0);
  assert.equal(planet.ready, false);
});

test("missing optional files keep the surface usable without white emission", async (t) => {
  t.mock.method(console, "warn", () => {});
  t.mock.method(TextureLoader.prototype, "loadAsync", async (url) => {
    if (!url.endsWith("/base-color.png")) throw new Error("missing");
    return new Texture();
  });
  const config = getPlanetConfig();
  config.textures.emissive = "emissive.png";
  const planet = createPlanet(config);
  t.after(() => planet.dispose());
  planet.load(() => {}, assert.fail);
  await settle();
  assert.equal(planet.ready, true);
  assert.equal(planet.group.children.length, 1);
  assert.equal(planet.group.children[0].material.emissive.getHex(), 0);
});

test("failed base invokes fallback and late maps are released without redraw", async (t) => {
  const late = Promise.withResolvers();
  const release = t.mock.fn();
  t.mock.method(TextureLoader.prototype, "loadAsync", async (url) => {
    if (url.endsWith("/base-color.png")) throw new Error("missing base");
    await late.promise;
    const texture = new Texture();
    texture.addEventListener("dispose", release);
    return texture;
  });
  const planet = createPlanet(getPlanetConfig());
  const fallback = t.mock.fn(() => planet.dispose());
  const refresh = t.mock.fn();
  planet.load(refresh, fallback);
  await settle();
  assert.equal(fallback.mock.callCount(), 1);
  late.resolve();
  await settle();
  assert.equal(refresh.mock.callCount(), 0);
  assert.equal(release.mock.callCount(), 3);
});
