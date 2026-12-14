import { planets } from "../data/planets.js";
import { systems } from "../data/systems.js";

export function initGalaxy() {
  const galaxy = document.querySelector(".galaxy");
  if (!galaxy || galaxy.hasAttribute("data-galaxy-ready")) return;

  const buttons = [...galaxy.querySelectorAll("button[data-system-id]")];
  const panel = galaxy.querySelector(".system-panel");
  const legend = galaxy.querySelector('.atlas__legend[role="status"] span');
  if (!panel || !legend || buttons.length !== 3) return;

  const fields = {
    nameEn: panel.querySelector(".section-title__label"),
    nameZh: panel.querySelector(".section-title__heading"),
    description: panel.querySelector(".section-title__description"),
    code: panel.querySelector("[data-system-code]"),
    environment: panel.querySelector("[data-system-environment]"),
    image: panel.querySelector(".system-panel__media img"),
    primary: panel.querySelector("a.btn--primary"),
    label: panel.querySelector(".btn--primary [data-primary-label]"),
    secondary: panel.querySelector("a.btn--secondary"),
    availability: panel.querySelector(".system-panel__availability"),
  };
  if (Object.values(fields).some((field) => !field)) return;
  if (!panel.querySelector('a[href="#system-index"]') || !galaxy.querySelector("#system-index")) return;

  // 先驗證整張航圖，避免部分按鈕啟用後才發現資料缺漏。
  const regions = new Map();
  for (const button of buttons) {
    const id = button.dataset.systemId;
    const system = systems.find((item) => item.id === id);
    const planet = planets.find((item) => item.id === system?.planetId);
    if (!system || !planet || planet.systemId !== id || regions.has(id)) return;
    regions.set(id, { button, system, planet });
  }
  if (!regions.has("umbra")) return;

  let selectedId;
  function selectRegion(button) {
    const id = button.dataset.systemId;
    const region = regions.get(id);
    if (!region || region.button !== button || selectedId === id) return;

    const { system, planet } = region;
    const archive = `planets.html?planet=${encodeURIComponent(planet.id)}#archive-index`;
    const hasDetail = Boolean(planet.detailHref);

    fields.nameEn.textContent = system.nameEn;
    fields.nameZh.textContent = system.nameZh;
    // V2 黯霧星系摘要在第一句後換行，索引原文不變。
    fields.description.textContent = id === "umbra"
      ? system.description.replace("。", "。\n")
      : system.description;
    fields.code.textContent = planet.code;
    fields.environment.textContent = system.environment;
    // 避免新圖片下載期間仍顯示上一個星球。
    if (fields.image.getAttribute("src") !== planet.image) {
      const image = fields.image.cloneNode(false);
      image.alt = planet.alt;
      image.src = planet.image;
      fields.image.replaceWith(image);
      fields.image = image;
    }
    fields.primary.href = planet.detailHref ?? archive;
    fields.label.textContent = hasDetail ? "查看星球詳情" : "查看星球檔案";
    fields.secondary.hidden = !hasDetail;
    fields.secondary.href = archive;
    fields.availability.textContent = hasDetail ? "完整星球檔案已開放" : "完整詳細頁尚未開放";

    for (const item of buttons) {
      item.setAttribute("aria-pressed", String(item === button));
    }
    legend.textContent = system.nameZh;
    selectedId = id;
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      button.focus({ preventScroll: true });
      selectRegion(button);
    });
  }
  selectRegion(regions.get("umbra").button);
  for (const button of buttons) button.disabled = false;
  galaxy.setAttribute("data-galaxy-ready", "");
}
