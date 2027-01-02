import {
  AmbientLight, DirectionalLight, PerspectiveCamera, ReinhardToneMapping, Scene,
} from "../vendor/three/r187/three.module.js";
import { createPlanet } from "./planet-mesh.js";
import { createAtmosphere } from "./planet-atmosphere.js";

export const novaSettings = {
  surface: {
    roughness: 1, minRoughness: 0.56, metalness: 0, normalScale: 0.38,
    iceBrightness: 0.1,
    iceThreshold: [0.045, 0.18],
    iceRedBlueRatio: [0.11, 0.34],
  },
  cloudOpacity: 0.65,
  initialY: 335 * Math.PI / 180,
  sun: { color: 0xeaf4ff, intensity: 2.5, position: [-5, 4, 2] },
  ambient: { color: 0xb8d4ff, intensity: 0.46 },
  fill: { color: 0x668cff, intensity: 0.32, position: [4, 0, -2] },
  toneMapping: ReinhardToneMapping,
  exposure: 1.3,
  atmosphere: {
    enabled: true,
    nightColor: 0x244bba,
    nightIntensity: 0.1,
    inner: { radius: 1.012, color: 0xa6e8ff, secondary: 0x438bff, power: 3.8, intensity: 0.58 },
    outer: {
      radius: 1.08, color: 0x438bff, secondary: 0x654dff, intensity: 0.34,
      accent: 0xc078ff, accentStrength: 0.65,
    },
  },
};

function directionalLight({ color, intensity, position }) {
  const light = new DirectionalLight(color, intensity);
  light.position.set(...position);
  return light;
}

export function createPlanetScene() {
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 100);
  const planet = createPlanet(novaSettings);
  const { sun, ambient, fill } = novaSettings;
  const keyLight = directionalLight(sun);
  scene.add(planet.group, keyLight, directionalLight(fill),
    new AmbientLight(ambient.color, ambient.intensity));
  const atmosphere = novaSettings.atmosphere.enabled
    ? createAtmosphere(novaSettings.atmosphere, keyLight)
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
