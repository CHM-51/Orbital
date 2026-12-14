import { species } from "../data/species.js";
import { dispatch, getSnapshot, subscribe } from "../core/exploration.js";

export function initDeepDive() {
  const page = document.querySelector(".dive-page");
  if (!page || page.hasAttribute("data-dive-ready")) return;

  const header = page.querySelector(".dive-header");
  const progress = header?.querySelector("#sample-progress");
  const dialog = page.querySelector("dialog.species-dialog");
  if (!dialog?.showModal || progress?.max !== 3 || progress.value !== 0) return;

  const closeButtons = dialog.querySelectorAll("button[data-close]");
  const favorite = dialog.querySelector("button[data-favorite]");
  const fields = {
    name: dialog.querySelector("#species-name"),
    english: dialog.querySelector("[data-name-en]"),
    habitat: dialog.querySelector("[data-habitat]"),
    description: dialog.querySelector("[data-description]"),
    image: dialog.querySelector("img"),
    favoriteLabel: favorite?.querySelector("span"),
  };
  if (closeButtons.length !== 2 || Object.values(fields).some((field) => !field)) return;

  const hotspots = page.querySelectorAll("button[data-species-id]");
  const targets = new Map();
  if (hotspots.length !== 3 || species.length !== hotspots.length) return;
  for (const button of hotspots) {
    const id = button.dataset.speciesId;
    const item = species.find((entry) => entry.id === id);
    if (!item || targets.has(id) || item.planetId !== "nova-07") return;
    if (button.closest(".dive-stop")?.id !== item.stationId) return;
    if (button.closest(".dive-species")?.querySelector("img")?.getAttribute("src") !== item.image) return;
    targets.set(id, { button, item });
  }

  let active = null;

  function render(snapshot) {
    for (const [id, { button, item }] of targets) {
      const observed = snapshot.observedSpeciesIds.includes(id);
      button.toggleAttribute("data-observed", observed);
      button.setAttribute("aria-label", `觀測${item.nameZh}${observed ? "，已觀測" : ""}`);
    }
    if (!active) return;
    const selected = snapshot.favoriteSpeciesIds.includes(active.item.id);
    favorite.setAttribute("aria-pressed", String(selected));
    favorite.classList.toggle("btn--primary", !selected);
    favorite.classList.toggle("btn--ghost", selected);
    fields.favoriteLabel.textContent = selected ? "已收藏・取消" : "加入收藏";
  }

  function openSpecies(button) {
    const target = targets.get(button.dataset.speciesId);
    if (target?.button !== button || dialog.open || active) return;
    const { item } = target;
    const scrollY = window.scrollY;
    fields.name.textContent = item.nameZh;
    fields.english.textContent = item.nameEn;
    fields.habitat.textContent = item.habitat;
    fields.description.textContent = item.description;
    fields.image.alt = item.alt;
    fields.image.src = item.image;
    try {
      dialog.showModal();
    } catch (error) {
      console.warn("無法開啟生物資訊。", error);
      return;
    }
    if (!dialog.open) return;
    active = { ...target, scrollY };
    dialog.scrollTop = 0;
    dispatch({ type: "observeSpecies", speciesId: item.id });
    // 重開已觀測生物時不會產生新事件，仍要同步該生物的收藏狀態。
    render(getSnapshot());
  }

  for (const button of hotspots) {
    button.addEventListener("click", () => openSpecies(button));
  }
  favorite.addEventListener("click", () => {
    if (!active || !dialog.open) return;
    dispatch({
      type: "setFavorite",
      speciesId: active.item.id,
      selected: favorite.getAttribute("aria-pressed") !== "true",
    });
  });
  for (const button of closeButtons) {
    button.addEventListener("click", () => dialog.close());
  }
  // 原生 Escape 和兩個關閉按鈕共用歸還焦點與捲動位置的流程。
  dialog.addEventListener("close", () => {
    if (!active) return;
    active.button.focus({ preventScroll: true });
    window.scrollTo(0, active.scrollY);
    active = null;
  });

  const observer = new ResizeObserver(() => {
    page.style.setProperty("--dive-offset", `${header.offsetHeight}px`);
  });
  observer.observe(header);
  subscribe(render);
  render(getSnapshot());
  page.setAttribute("data-dive-ready", "");
  for (const button of hotspots) button.disabled = false;
}
