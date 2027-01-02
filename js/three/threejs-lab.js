const stage = document.querySelector(".planet-lab");
const fallback = stage?.querySelector("img");
let dispose;
let generation = 0;

async function start() {
  if (!fallback || dispose) return;
  const current = ++generation;
  try {
    const { mountPlanet } = await import("./planet-renderer.js");
    if (current === generation) dispose = mountPlanet(stage, fallback);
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
