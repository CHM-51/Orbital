import { planets } from "../data/planets.js";
import { systems } from "../data/systems.js";

export function initPlanetFilter() {
  const archive = document.querySelector("#archive-index");
  if (!archive || archive.hasAttribute("data-filter-ready")) return;

  const search = archive.querySelector('input[type="search"]');
  const buttons = [...archive.querySelectorAll(".archive-filters button")];
  const cards = [...archive.querySelectorAll(".planet-card--archive")];
  const count = archive.querySelector(".archive-index__count");
  const empty = archive.querySelector(".archive-index__empty");
  const clear = archive.querySelector(".archive-index__clear");
  if (!search || !count || !empty || !clear) return;

  // 完整核對控制項與靜態卡片後才啟用，避免部分資料無法復原。
  const types = new Set(["all", ...planets.map((planet) => planet.type)]);
  for (const button of buttons) {
    if (!types.delete(button.dataset.filterType)) return;
  }
  if (types.size || cards.length !== planets.length) return;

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
      card.hidden = !(matchesSearch && matchesType);
      if (!card.hidden) total++;
    }

    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.filterType === selectedType));
    }
    const message = `共 ${total} 筆檔案`;
    if (count.textContent !== message) count.textContent = message;
    empty.hidden = total !== 0;
    clear.hidden = !query && selectedType === "all";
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
    selectedType = "all";
    render();
    search.focus();
    removePresetParam();
  });

  search.value = preset?.code ?? "";
  render();
  search.disabled = false;
  for (const button of buttons) button.disabled = false;
  archive.setAttribute("data-filter-ready", "");
}
