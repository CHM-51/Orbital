import catalog from "../data/planet-catalog.json" with { type: "json" };
import { ReinhardToneMapping } from "../vendor/three/r187/three.module.js";

const defaultId = "nova-07";
const catalogById = new Map(catalog.map((planet) => [planet.id, planet]));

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

const configs = new Map([[defaultId, nova]]);

export function getPlanetConfig(requestedId = defaultId) {
  const known = catalogById.has(requestedId);
  const id = known ? requestedId : defaultId;
  const config = configs.get(id);
  if (!config) return { id, requestedId, status: "pending" };

  // 每次回傳獨立設定，避免場景調整影響下一次載入。
  const { code, nameZh } = catalogById.get(id);
  return {
    ...structuredClone(config),
    id,
    requestedId,
    status: known ? "ready" : "unknown",
    label: `${code} ${nameZh}`,
  };
}
