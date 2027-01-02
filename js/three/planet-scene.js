import { AmbientLight, DirectionalLight, PerspectiveCamera, Scene } from "../vendor/three/r187/three.module.js";
import { createPlanet } from "./planet-mesh.js";

export function createPlanetScene() {
  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.1, 100);
  const planet = createPlanet();
  const sun = new DirectionalLight(0xffffff, 3);
  sun.position.set(-4, 4, 3);
  scene.add(planet.mesh, sun, new AmbientLight(0xffffff, 0.18));

  function resize(width, height) {
    camera.aspect = width / height;
    // 以視線與單位球的切點計算距離，讓球體直徑維持短邊的 65%。
    const halfFov = camera.fov * Math.PI / 360;
    const slope = 0.65 * Math.min(1, camera.aspect) * Math.tan(halfFov);
    camera.position.z = 1 / Math.sin(Math.atan(slope));
    camera.updateProjectionMatrix();
  }

  return { scene, camera, resize, rotate: planet.rotate, dispose: planet.dispose };
}
