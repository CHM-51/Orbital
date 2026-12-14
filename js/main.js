import { initNavigation } from "./modules/navigation.js";

initNavigation();

const detail = document.querySelector("main.planet-detail[data-planet-id]");
if (detail?.querySelector("#orbit #planet-title")) {
  Promise.all([import("./core/exploration-session.js"), import("./data/planets.js"), import("./modules/storage-status.js")])
    .then(([{ getSession }, { planets }, { bindStorageStatus }]) => {
      const planet = planets.find((item) => item.id === detail.dataset.planetId);
      if (!planet?.detailHref || !location.pathname.endsWith("/" + planet.detailHref)) return;
      const session = getSession();
      const visit = async () => {
        if (document.querySelector("main.planet-detail[data-planet-id]") === detail
          && detail.dataset.planetId === planet.id && detail.querySelector("#orbit #planet-title")
          && location.pathname.endsWith("/" + planet.detailHref)) {
          await session.dispatch({ type: "visitDetail", planetId: planet.id });
        }
      };
      const status = detail.querySelector("[data-storage]");
      if (status) bindStorageStatus(status, session, visit, { initialVisit: true });
      session.ready.then(() => {
        if (session.getEpoch()) return visit();
      });
      window.addEventListener("pageshow", async (event) => {
        if (!event.persisted) return;
        await session.refresh(true);
        if (session.getEpoch()) await visit();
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
