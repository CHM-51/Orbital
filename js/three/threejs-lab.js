import { selectLabPlanet } from "./planet-selection.js";

const stage = document.querySelector(".planet-lab");
const selection = selectLabPlanet(location.search);
const fallback = new Image();
const title = `${selection.label} 星球測試`;
document.title = `${title}｜ORBITAL`;
const heading = stage?.querySelector("h1");
if (heading) heading.textContent = title;
fallback.alt = selection.alt;
fallback.src = selection.image;
stage?.append(fallback);
let dispose;
let generation = 0;

async function start() {
  if (!stage || dispose) return;
  const current = ++generation;
  try {
    const { getPlanetConfig } = await import("./planet-configs.js");
    if (current !== generation) return;
    const config = getPlanetConfig(selection.requestedId);
    stage.dataset.planetId = config.id;
    stage.dataset.planetStatus = config.status;
    if (config.status === "pending") return;
    if (config.status === "unknown") console.warn("未知星球，顯示預設星球。");
    const { mountPlanet } = await import("./planet-renderer.js");
    if (current === generation) dispose = mountPlanet(stage, fallback, config);
  } catch (error) {
    console.warn("無法啟動星球測試，保留靜態圖片。", error);
  }
}

window.addEventListener("pagehide", () => {
  generation++;
  dispose?.();
  dispose = undefined;
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) start();
});
start();
