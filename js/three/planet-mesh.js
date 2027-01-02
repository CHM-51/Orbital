import { Mesh, MeshStandardMaterial, SphereGeometry } from "../vendor/three/r187/three.module.js";

const radiansPerSecond = 2 * Math.PI / 120;

export function createPlanet() {
  const geometry = new SphereGeometry(1, 64, 64);
  const material = new MeshStandardMaterial({ color: 0x8cbfd9 });
  const mesh = new Mesh(geometry, material);

  return {
    mesh,
    rotate(seconds) {
      mesh.rotation.y = (mesh.rotation.y + radiansPerSecond * seconds) % (2 * Math.PI);
    },
    dispose() {
      mesh.removeFromParent();
      geometry.dispose();
      material.dispose();
    },
  };
}
