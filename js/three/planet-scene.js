import {
  AmbientLight, DirectionalLight, PerspectiveCamera, Scene,
} from "../vendor/three/r187/three.module.js";
import { createPlanet } from "./planet-mesh.js";
import { createAtmosphere } from "./planet-atmosphere.js";
import { getPlanetConfig } from "./planet-configs.js";

function directionalLight({ color, intensity, position }) {
  const light = new DirectionalLight(color, intensity);
  light.position.set(...position);
  return light;
}

export function createPlanetScene(config = getPlanetConfig()) {
  if (config.status === "pending") return null;
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 100);
  const planet = createPlanet(config);
  const { sun, ambient, fill } = config.lighting;
  const keyLight = directionalLight(sun);
  scene.add(planet.group, keyLight, directionalLight(fill),
    new AmbientLight(ambient.color, ambient.intensity));
  const atmosphere = config.atmosphere?.enabled
    ? createAtmosphere(config.atmosphere, keyLight)
    : null;
  if (atmosphere) scene.add(...atmosphere.shells);

  function resize(width, height) {
    camera.aspect = width / height;
    // 以視線與單位球的切點計算距離，讓球體直徑維持短邊的 65%。
    const halfFov = camera.fov * Math.PI / 360;
    const slope = 0.65 * Math.min(1, camera.aspect) * Math.tan(halfFov);
    camera.position.z = 1 / Math.sin(Math.atan(slope));
    camera.updateProjectionMatrix();
  }

  return { scene, camera, resize, planet, atmosphere };
}
