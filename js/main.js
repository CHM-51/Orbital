import { initNavigation } from "./modules/navigation.js";

initNavigation();

const detail = document.querySelector("main.planet-detail[data-planet-id]");
if (detail?.querySelector("#orbit #planet-title")) {
  Promise.all([import("./core/exploration.js"), import("./data/planets.js")])
    .then(([{ dispatch }, { planets }]) => {
      const planet = planets.find((item) => item.id === detail.dataset.planetId);
      if (!planet?.detailHref || !location.pathname.endsWith("/" + planet.detailHref)) return;
      const visit = () => dispatch({ type: "visitDetail", planetId: planet.id });
      visit();
      window.addEventListener("pageshow", (event) => {
        if (event.persisted) visit();
      });
    })
    .catch((error) => console.warn("星球瀏覽任務未啟用。", error));
}

if (document.querySelector(".missions")) {
  import("./modules/missions.js")
    .then(({ initMissions }) => initMissions())
    .catch((error) => console.warn("任務紀錄未啟用。", error));
}

if (document.querySelector(".dive-page")) {
  import("./modules/deep-dive.js")
    .then(({ initDeepDive }) => initDeepDive())
    .catch((error) => console.warn("生物觀測未啟用，保留深潛場景。", error));
}

if (document.querySelector(".galaxy")) {
  import("./modules/galaxy.js")
    .then(({ initGalaxy }) => initGalaxy())
    .catch((error) => console.warn("星域切換未啟用，保留靜態航圖。", error));
}

if (document.querySelector("#archive-index")) {
  import("./modules/planet-filter.js")
    .then(({ initPlanetFilter }) => initPlanetFilter())
    .catch((error) => console.warn("星球篩選未啟用，保留靜態檔案。", error));
}
