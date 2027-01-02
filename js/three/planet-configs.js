import { defaultId, resolvePlanet } from "./planet-selection.js";
import { ReinhardToneMapping } from "../vendor/three/r187/three.module.js";

// 只有具備正式貼圖的星球才登記渲染配置。
const nova = {
  textureRoot: new URL("../../assets/textures/nova-07/", import.meta.url).href,
  textures: {
    baseColor: "base-color.png",
    normal: "normal.png",
    roughness: "roughness.png",
    cloudAlpha: "cloud-alpha.png",
  },
  shader: "ice",
  rotation: { surfaceSeconds: 120, cloudSeconds: 108 },
  surface: {
    roughness: 1, minRoughness: 0.56, metalness: 0, normalScale: 0.38,
    iceBrightness: 0.1,
    iceThreshold: [0.045, 0.18],
    iceRedBlueRatio: [0.11, 0.34],
  },
  cloudOpacity: 0.65,
  initialY: 335 * Math.PI / 180,
  lighting: {
    sun: { color: 0xeaf4ff, intensity: 2.5, position: [-5, 4, 2] },
    ambient: { color: 0xb8d4ff, intensity: 0.46 },
    fill: { color: 0x668cff, intensity: 0.32, position: [4, 0, -2] },
  },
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

const elysia = {
  textureRoot: new URL("../../assets/textures/elysia/", import.meta.url).href,
  textures: {
    baseColor: "base-color.png",
    normal: "normal.png",
    roughness: "roughness.png",
    emissive: "emissive.png",
    cloudAlpha: "cloud-alpha.png",
  },
  shader: "volcanic",
  rotation: { surfaceSeconds: 150, cloudSeconds: 128 },
  surface: {
    roughness: 1, minRoughness: 0.42, metalness: 0, normalScale: 0.45,
    emissiveIntensity: 1.5, pulseSeconds: 8, pulseAmplitude: 0.06,
  },
  cloudOpacity: 0.28,
  cloudColor: 0xb2a6bf,
  initialY: 270 * Math.PI / 180,
  lighting: {
    sun: { color: 0xffe6da, intensity: 2.5, position: [-5, 4, 2] },
    ambient: { color: 0xd6c2ff, intensity: 0.48 },
    fill: { color: 0x9973db, intensity: 0.35, position: [4, 0, -2] },
  },
  toneMapping: ReinhardToneMapping,
  exposure: 1.25,
  atmosphere: {
    enabled: true,
    nightColor: 0x712347,
    nightIntensity: 0.12,
    inner: { radius: 1.012, color: 0xff925a, secondary: 0xe44824, power: 3.8, intensity: 0.58 },
    outer: {
      radius: 1.08, color: 0xc53a26, secondary: 0x712347, intensity: 0.34,
      accent: 0xff7540, accentStrength: 0.65,
    },
  },
};

const veran = {
  textureRoot: new URL("../../assets/textures/veran/", import.meta.url).href,
  textures: {
    baseColor: "base-color.png",
    normal: "normal.png",
    roughness: "roughness.png",
    cloudAlpha: "cloud-alpha.png",
  },
  shader: "rocky",
  rotation: { surfaceSeconds: 165, cloudSeconds: 115 },
  surface: { roughness: 1, minRoughness: 0.65, metalness: 0, normalScale: 0.48 },
  cloudOpacity: 0.32,
  cloudColor: 0xebc58a,
  cloudRadius: 1.012,
  initialY: 240 * Math.PI / 180,
  lighting: {
    sun: { color: 0xfff0d4, intensity: 2.4, position: [-5, 4, 2] },
    ambient: { color: 0xe8d5bc, intensity: 0.42 },
    fill: { color: 0xc48a56, intensity: 0.28, position: [4, 0, -2] },
  },
  toneMapping: ReinhardToneMapping,
  exposure: 1.15,
  atmosphere: {
    enabled: true,
    nightColor: 0x704023,
    nightIntensity: 0.12,
    inner: { radius: 1.018, color: 0xffe4a1, secondary: 0xecaf50, power: 3.8, intensity: 0.58 },
    outer: {
      radius: 1.095, color: 0xe7a13c, secondary: 0xa75a25, intensity: 0.34,
      accent: 0xffcf74, accentStrength: 0.65,
    },
  },
};

const configs = new Map([[defaultId, nova], ["elysia", elysia], ["veran", veran]]);

export function getPlanetConfig(requestedId = defaultId) {
  const { id, label } = resolvePlanet(requestedId);
  const config = configs.get(id);
  if (!config) return { id, requestedId, status: "pending" };

  // 每次回傳獨立設定，避免場景調整影響下一次載入。
  return {
    ...structuredClone(config),
    id,
    requestedId,
    status: id === requestedId ? "ready" : "unknown",
    label,
  };
}
