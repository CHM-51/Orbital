const stage = document.querySelector(".planet-lab");
const fallback = stage?.querySelector("img");
const defaultImage = fallback?.getAttribute("src");
const defaultAlt = fallback?.alt;
let dispose;
let generation = 0;

function updateFallback(selection) {
  const title = `${selection.label} 星球測試`;
  document.title = `${title}｜ORBITAL`;
  const heading = stage.querySelector("h1");
  if (heading) heading.textContent = title;
  if (fallback.getAttribute("src") === selection.image) return;

  fallback.onerror = () => {
    fallback.onerror = null;
    fallback.alt = defaultAlt;
    fallback.src = defaultImage;
  };
  fallback.alt = selection.alt;
  fallback.src = selection.image;
}

async function start() {
  if (!fallback || dispose) return;
  const current = ++generation;
  const debug = new URLSearchParams(location.search).get("debug") === "1";
  const startedAt = debug ? performance.now() : undefined;
  try {
    // 所需模組都可用後才更換 HTML 預設圖，載入失敗時仍有可見內容。
    const { selectLabPlanet, resolvePlanet } = await import("./planet-selection.js");
    if (current !== generation) return;
    const selection = selectLabPlanet(location.search);
    const { getPlanetConfig } = await import("./planet-configs.js");
    if (current !== generation) return;
    const config = getPlanetConfig(selection.requestedId);
    const renderer = config.status === "pending" ? null : await import("./planet-renderer.js");
    const monitor = debug && renderer ? await import("./planet-debug.js") : null;
    if (current !== generation) return;
    updateFallback(selection);
    stage.dataset.planetId = config.id;
    stage.dataset.planetStatus = config.status;
    if (config.status === "unknown") console.warn("未知星球，顯示預設星球。");
    const createDebug = monitor ? () => monitor.createPlanetDebug(stage, config, startedAt) : undefined;
    dispose = renderer?.mountPlanet(stage, fallback, config, createDebug, (active) => {
      if (active === config) return;
      updateFallback(resolvePlanet(active.id));
      stage.dataset.planetId = active.id;
      stage.dataset.planetStatus = active.status;
      try {
        const url = new URL(location.href);
        url.searchParams.set("planet", active.id);
        history.replaceState(history.state, "", url);
      } catch (error) {
        console.warn("星球已切換，無法同步網址。", error);
      }
    });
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
await start();
