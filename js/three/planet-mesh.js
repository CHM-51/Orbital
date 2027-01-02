import {
  ClampToEdgeWrapping, Group, Mesh, MeshStandardMaterial, NoColorSpace,
  RepeatWrapping, SphereGeometry, SRGBColorSpace, TextureLoader,
} from "../vendor/three/r187/three.module.js";
import { createSurfaceMaterial } from "./planet-material.js";

const turn = 2 * Math.PI;

function createClouds({ cloudRadius = 1.008, cloudColor = 0xffffff, cloudOpacity }) {
  const clouds = new Mesh(new SphereGeometry(cloudRadius, 64, 64), new MeshStandardMaterial({
    color: cloudColor,
    transparent: true,
    opacity: cloudOpacity,
    depthWrite: false,
  }));
  clouds.renderOrder = 2;
  return clouds;
}

export function createPlanet(config) {
  const { textureRoot, textures, rotation, initialY } = config;
  if (!textureRoot || !textures?.baseColor) throw new Error("缺少星球底色貼圖設定。");

  const group = new Group();
  const surface = new Mesh(new SphereGeometry(1, 64, 64), createSurfaceMaterial(config));
  // 固定透明繪製路徑並保留深度寫入，切換只改 opacity，不重編 Shader。
  surface.material.transparent = true;
  surface.rotation.y = initialY;
  const clouds = textures.cloudAlpha ? createClouds(config) : null;
  const loader = new TextureLoader();
  const loaded = new Set();
  let disposed = false;
  let started = false;

  async function loadMap(mesh, slot, file, refresh, onTexture) {
    const texture = await loader.loadAsync(new URL(file, textureRoot).href);
    if (disposed) {
      texture.dispose();
      return;
    }
    loaded.add(texture);
    texture.colorSpace = slot === "map" || slot === "emissiveMap" ? SRGBColorSpace : NoColorSpace;
    texture.wrapS = RepeatWrapping;
    texture.wrapT = ClampToEdgeWrapping;
    mesh.material[slot] = texture;
    // 發光貼圖載入成功才啟用，避免失敗時整顆星球發白。
    if (slot === "emissiveMap") mesh.material.emissive.setHex(0xffffff);
    mesh.material.needsUpdate = true;
    if (slot === "map" || slot === "alphaMap") group.add(mesh);
    onTexture?.(true);
    refresh();
  }

  return {
    group,
    setOpacity(value) {
      surface.material.opacity = value;
      if (clouds) clouds.material.opacity = config.cloudOpacity * value;
    },
    load(refresh, onBaseError, onTexture) {
      if (started || disposed) return;
      started = true;
      loadMap(surface, "map", textures.baseColor, refresh, onTexture).catch((error) => {
        if (!disposed) onBaseError(error);
      });
      for (const [mesh, slot, file] of [
        [surface, "normalMap", textures.normal],
        [surface, "roughnessMap", textures.roughness],
        [surface, "emissiveMap", textures.emissive],
        [clouds, "alphaMap", textures.cloudAlpha],
      ]) {
        if (!file) continue;
        loadMap(mesh, slot, file, refresh, onTexture).catch(() => {
          if (disposed) return;
          onTexture?.(false);
          console.warn(`無法載入 ${file}，略過此貼圖。`);
        });
      }
    },
    get ready() {
      return !disposed && Boolean(surface.material.map);
    },
    updateEmission(seconds, reducedMotion) {
      const pulse = surface.material.userData.pulse;
      if (!pulse || disposed) return;
      pulse.amplitude.value = reducedMotion ? 0 : config.surface.pulseAmplitude;
      if (!reducedMotion) pulse.time.value = (pulse.time.value + seconds) % config.surface.pulseSeconds;
    },
    rotate(seconds, autoSeconds = seconds) {
      const { surfaceSeconds, cloudSeconds } = rotation;
      const spin = turn * autoSeconds / surfaceSeconds;
      surface.rotation.y = (surface.rotation.y + spin) % turn;
      if (clouds) {
        // 拖曳時只保留雲層相對於地表的漂移。
        const drift = turn * seconds * (1 / cloudSeconds - 1 / surfaceSeconds);
        clouds.rotation.y = (clouds.rotation.y + spin + drift) % turn;
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      group.removeFromParent();
      group.clear();
      for (const texture of loaded) texture.dispose();
      loaded.clear();
      for (const mesh of [surface, clouds]) {
        if (!mesh) continue;
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    },
  };
}
