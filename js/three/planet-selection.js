import catalog from "../data/planet-catalog.json" with { type: "json" };

export const defaultId = "nova-07";
const catalogById = new Map(catalog.map((planet) => [planet.id, planet]));

// 選星及靜態圖不依賴 WebGL 或 Three.js，渲染模組失敗仍能呈現對應星球。
export function resolvePlanet(requestedId = defaultId) {
  const planet = catalogById.get(requestedId) ?? catalogById.get(defaultId);
  return {
    id: planet.id,
    requestedId,
    label: `${planet.code} ${planet.nameZh}`,
    image: planet.id === defaultId ? "assets/images/planets/hero-nova-07.webp" : planet.image,
    alt: planet.id === defaultId ? "藍紫色的冰穹星，環繞著細長光軌，兩側可見遠方的行星" : planet.alt,
  };
}

export function selectLabPlanet(search) {
  return resolvePlanet(new URLSearchParams(search).get("planet") ?? defaultId);
}
