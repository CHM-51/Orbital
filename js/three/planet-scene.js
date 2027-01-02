import {
  AmbientLight, DirectionalLight, Group, PerspectiveCamera, Scene,
} from "../vendor/three/r187/three.module.js";
import { createPlanet } from "./planet-mesh.js";
import { createAtmosphere } from "./planet-atmosphere.js";
import { getPlanetConfig } from "./planet-configs.js";

function directionalLight({ color, intensity, position }) {
  const light = new DirectionalLight(color, intensity);
  light.position.set(...position);
  return light;
}

export function createPlanetInstance(config = getPlanetConfig()) {
  if (config.status === "pending") return null;
  const root = new Group();
  const planet = createPlanet(config);
  const { sun, ambient, fill } = config.lighting;
  const keyLight = directionalLight(sun);
  const lights = [keyLight, directionalLight(fill), new AmbientLight(ambient.color, ambient.intensity)];
  const atmosphere = config.atmosphere?.enabled
    ? createAtmosphere(config.atmosphere, keyLight)
    : null;
  root.add(planet.group);
  if (atmosphere) root.add(...atmosphere.shells);

  function dispose() {
    root.removeFromParent();
    for (const light of lights) light.removeFromParent();
    atmosphere?.dispose();
    planet.dispose();
  }

  function setOpacity(value) {
    planet.setOpacity(value);
    for (const shell of atmosphere?.shells ?? []) {
      const layer = shell.material.defines.OUTER_SHELL ? config.atmosphere.outer : config.atmosphere.inner;
      shell.material.uniforms.intensity.value = layer.intensity * value;
    }
  }

  return { config, root, lights, planet, atmosphere, setOpacity, dispose };
}

export function createPlanetScene() {
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 100);

  // 只替換本次繪製的星球與光源，保留共用場景物件。
  let attached;
  function select(instance) {
    if (instance.root.parent === scene) return;
    if (attached) scene.remove(attached.root, ...attached.lights);
    scene.add(instance.root, ...instance.lights);
    attached = instance;
  }

  function resize(width, height) {
    camera.aspect = width / height;
    // 以視線與單位球的切點計算距離，讓球體直徑維持短邊的 65%。
    const halfFov = camera.fov * Math.PI / 360;
    const slope = 0.65 * Math.min(1, camera.aspect) * Math.tan(halfFov);
    camera.position.z = 1 / Math.sin(Math.atan(slope));
    camera.updateProjectionMatrix();
  }

  return { scene, camera, resize, select };
}
