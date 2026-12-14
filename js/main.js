import { initNavigation } from "./modules/navigation.js";

initNavigation();

if (document.querySelector("#archive-index")) {
  import("./modules/planet-filter.js")
    .then(({ initPlanetFilter }) => initPlanetFilter())
    .catch((error) => console.warn("星球篩選未啟用，保留靜態檔案。", error));
}
