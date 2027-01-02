import { planets as originals } from "../data/planets.js";
import { systems } from "../data/systems.js";

function watchImage(image) {
  function showError() {
    const message = document.createElement("p");
    message.className = "planet-card__image-error";
    message.textContent = "圖片暫時無法顯示";
    image.replaceWith(message);
  }
  if (image.complete && !image.naturalWidth) showError();
  else image.addEventListener("error", showError, { once: true });
}

async function expandCatalog(grid, buttons) {
  const { loadPlanetCatalog } = await import("./planet-catalog.js");
  const result = await loadPlanetCatalog();
  if (result.source !== "catalog") return originals;

  // 前三張保留原始 HTML。其餘卡片沿用未開放的版型，全部建好才加入頁面。
  const template = grid.querySelector('[data-planet-id="elysia"]');
  const labels = new Map(buttons.map((button) => [button.dataset.filterType, button.textContent]));
  const fragment = document.createDocumentFragment();
  for (const planet of result.planets.slice(originals.length)) {
    const card = template.cloneNode(true);
    card.dataset.planetId = planet.id;
    const image = card.querySelector("img");
    image.alt = planet.alt;
    image.width = image.height = 1254;
    image.src = planet.image;
    card.querySelector("h3").textContent = planet.code;
    card.querySelector(".badge").textContent = labels.get(planet.type);
    card.querySelector(".planet-card__origin strong").textContent = planet.nameZh;
    card.querySelector(".planet-card__origin span").textContent =
      systems.find((system) => system.id === planet.systemId).nameZh;
    card.querySelector(".planet-card__description").textContent = planet.description;
    const action = card.querySelector(".planet-card__action a");
    action.removeAttribute("href");
    action.setAttribute("aria-disabled", "true");
    action.setAttribute("aria-label", `檔案預覽：${planet.code}`);
    fragment.append(card);
  }
  grid.append(fragment);
  return result.planets;
}

export async function initPlanetFilter() {
  const archive = document.querySelector("#archive-index");
  if (!archive || archive.matches("[data-filter-ready], [data-filter-loading]")) return;

  const search = archive.querySelector('input[type="search"]');
  const buttons = [...archive.querySelectorAll(".archive-filters button")];
  const grid = archive.querySelector(".archive-index__grid");
  const systemFilter = archive.querySelector(".archive-system");
  const count = archive.querySelector(".archive-index__count");
  const empty = archive.querySelector(".archive-index__empty");
  const clear = archive.querySelector(".archive-index__clear");
  if (!grid || !systemFilter || !search || !count || !empty || !clear) return;

  // 完整核對控制項與靜態卡片後才啟用，避免部分資料無法復原。
  const types = new Set(["all", ...originals.map((planet) => planet.type)]);
  for (const button of buttons) {
    if (!types.delete(button.dataset.filterType)) return;
  }
  if (types.size || grid.children.length !== originals.length) return;

  archive.setAttribute("data-filter-loading", "");
  let planets = originals;
  try {
    planets = await expandCatalog(grid, buttons);
  } catch (error) {
    console.warn("保留原有星球檔案。", error);
  } finally {
    archive.removeAttribute("data-filter-loading");
  }
  const cards = grid.querySelectorAll(".planet-card--archive");
  for (const image of grid.querySelectorAll(".planet-card__image")) watchImage(image);
  for (const system of systems) systemFilter.add(new Option(system.nameZh, system.id));

  const entries = [];
  const remaining = new Map(planets.map((planet) => [planet.id, planet]));
  for (const card of cards) {
    const planet = remaining.get(card.dataset.planetId);
    if (!planet) return;
    const system = systems.find((item) => item.id === planet.systemId);
    if (!system) return;
    const fields = [planet.code, planet.nameZh, system.nameEn, system.nameZh];
    entries.push({ card, planet, keywords: fields.map((field) => field.toLowerCase()) });
    remaining.delete(planet.id);
  }

  const initialId = new URLSearchParams(location.search).get("planet");
  let preset = planets.find((planet) => planet.id === initialId);
  let selectedType = "all";

  function render() {
    const query = search.value.trim().toLowerCase();
    let total = 0;
    for (const { card, planet, keywords } of entries) {
      const matchesSearch = preset
        ? planet.id === preset.id
        : keywords.some((keyword) => keyword.includes(query));
      const matchesType = selectedType === "all" || planet.type === selectedType;
      const matchesSystem = !systemFilter.value || systemFilter.value === planet.systemId;
      card.hidden = !(matchesSearch && matchesType && matchesSystem);
      if (!card.hidden) total++;
    }

    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.filterType === selectedType));
    }
    const message = `共 ${total} 筆檔案`;
    if (count.textContent !== message) count.textContent = message;
    empty.hidden = total !== 0;
    clear.hidden = !query && selectedType === "all" && !systemFilter.value;
  }

  function removePresetParam() {
    const url = new URL(location.href);
    if (!url.searchParams.has("planet")) return;
    url.searchParams.delete("planet");
    try {
      history.replaceState(history.state, "", url);
    } catch (error) {
      console.warn("網址未更新，重新載入時可能再次套用預篩。", error);
    }
  }

  systemFilter.addEventListener("change", render);
  search.addEventListener("input", () => {
    preset = null;
    render();
    if (!search.value.trim()) removePresetParam();
  });
  for (const button of buttons) {
    button.addEventListener("click", () => {
      selectedType = button.dataset.filterType;
      render();
    });
  }
  clear.addEventListener("click", () => {
    preset = null;
    search.value = "";
    systemFilter.value = "";
    selectedType = "all";
    render();
    search.focus();
    removePresetParam();
  });

  search.value = preset?.code ?? "";
  render();
  search.disabled = false;
  systemFilter.disabled = false;
  for (const button of buttons) button.disabled = false;
  archive.setAttribute("data-filter-ready", "");
}
