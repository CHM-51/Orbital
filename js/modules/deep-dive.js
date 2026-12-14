import { species } from "../data/species.js";
import { stations, iceEcho } from "../data/missions.js";
import { getSession } from "../core/exploration-session.js";
import { bindStorageStatus, canWrite } from "./storage-status.js";

export function initDeepDive() {
  const page = document.querySelector(".dive-page");
  if (!page || page.hasAttribute("data-dive-ready")) return;

  const header = page.querySelector(".dive-header");
  const progress = header?.querySelector("#sample-progress");
  const dialog = page.querySelector("dialog.species-dialog");
  const progressLabel = header?.querySelector('label[for="sample-progress"]');
  const prompt = page.querySelector(".sample-dialog");
  if (!dialog?.showModal || !prompt?.showModal || !progress || !progressLabel) return;

  const message = {
    label: prompt.querySelector(".section-title__label"),
    title: prompt.querySelector("#sample-title"),
    summary: prompt.querySelector("#sample-summary"),
    notice: prompt.querySelector(".sample-dialog__notice"),
    unlock: prompt.querySelector("#sample-unlock"),
    xp: prompt.querySelector(".sample-dialog__xp"),
    history: prompt.querySelector('a[href="missions.html#history"]'),
    resume: prompt.querySelector("button"),
  };
  if (Object.values(message).some((element) => !element)) return;
  const controls = [];
  for (const station of stations) {
    const stop = page.querySelector(`#${station.id}`);
    const button = stop?.querySelector(`button[data-station-id="${station.id}"]`);
    const label = button?.querySelector("span");
    const status = stop?.querySelector("[data-sample-status]");
    const feedback = stop?.querySelector(".sample-feedback");
    const heading = stop?.querySelector("h2");
    if (!label || !status || !feedback || !heading) return;
    controls.push({ station, button, label, status, feedback, heading });
  }

  const closeButtons = dialog.querySelectorAll("button[data-close]");
  const favorite = dialog.querySelector("button[data-favorite]");
  const fields = {
    name: dialog.querySelector("#species-name"),
    english: dialog.querySelector("[data-name-en]"),
    habitat: dialog.querySelector("[data-habitat]"),
    description: dialog.querySelector("[data-description]"),
    observation: dialog.querySelector("[data-observation]"),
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
  let sampling = null;
  let samplePending = false;
  const session = getSession();
  bindStorageStatus(page.querySelector("[data-storage]"), session);
  bindStorageStatus(dialog.querySelector("[data-storage]"), session, async () => {
    if (typeof active?.retrySelected === "boolean") await setFavorite(active.retrySelected);
    else await observe();
  });

  function renderSampleSummary() {
    const { station, complete } = sampling;
    const total = `${progress.value} / ${progress.max}`;
    const summary = complete
      ? `${station.name}已採樣・三站聲紋採樣完成　${total}`
      : `${station.name}的聲紋資料已記錄。\n調查進度：${total}`;
    if (message.summary.textContent !== summary) message.summary.textContent = summary;
  }

  function renderSamples(snapshot, status) {
    const sampledStationIds = snapshot?.sampledStationIds ?? [];
    progress.hidden = !snapshot;
    progress.max = iceEcho.stationIds.length;
    progress.value = sampledStationIds.length;
    progressLabel.textContent = snapshot ? `聲紋採樣進度　${progress.value} / ${progress.max}` : "採樣進度尚未載入";
    if (sampling && prompt.open) {
      if (sampling.epoch !== session.getEpoch() || !sampledStationIds.includes(sampling.station.id)) prompt.close();
      else renderSampleSummary();
    }
    for (const control of controls) {
      const done = sampledStationIds.includes(control.station.id);
      if ((done || !canWrite(status)) && document.activeElement === control.button) {
        control.heading.focus({ preventScroll: true });
      }
      control.button.disabled = done || !session.getEpoch() || !canWrite(status);
      control.feedback.textContent = "";
      control.label.textContent = done ? "已完成採樣" : "採集聲紋";
      control.status.textContent = !snapshot ? "尚未載入" : done ? "已採樣" : "尚未採樣";
      control.status.toggleAttribute("data-complete", done);
    }
  }

  function restoreStation() {
    if (!sampling) return;
    sampling.heading.focus({ preventScroll: true });
    window.scrollTo(0, sampling.scrollY);
    sampling = null;
  }

  async function sample({ station, heading, feedback }) {
    if (active || sampling || samplePending || dialog.open || prompt.open) return;
    samplePending = true;
    const scrollY = window.scrollY;
    const result = await session.dispatch({ type: "sampleStation", stationId: station.id });
    samplePending = false;
    if (result.status === "storage-error") feedback.textContent = "本次操作尚未儲存，請重試。";
    if (result.status !== "updated") return;

    const reward = result.snapshot.rewards[result.newRewardIds[0]];
    const complete = Boolean(reward);
    sampling = { heading, scrollY, station, complete, epoch: session.getEpoch() };
    prompt.classList.toggle("sample-dialog--complete", complete);
    message.label.textContent = complete ? "MISSION COMPLETE" : "SAMPLE ACQUIRED";
    message.title.textContent = complete ? iceEcho.title : "聲紋樣本採集成功";
    renderSampleSummary();
    const unlocks = [];
    if (result.newAchievementIds.includes("first-contact")) unlocks.push("初次接觸");
    if (result.newAchievementIds.includes("deep-echo")) unlocks.push("深淵回聲");
    message.unlock.textContent = unlocks.length ? `成就解鎖｜${unlocks.join("、")}` : "";
    message.unlock.hidden = !unlocks.length;
    message.xp.hidden = !complete;
    message.notice.hidden = !complete;
    message.history.hidden = !complete;
    message.xp.textContent = complete ? `+${reward.xp} XP` : "";
    try {
      prompt.showModal();
      prompt.scrollTop = 0;
    } catch (error) {
      feedback.textContent = [message.title, message.summary, message.xp, message.unlock, message.notice]
        .filter((field) => !field.hidden).map((field) => field.textContent).join(" ");
      restoreStation();
      console.warn("採樣已記錄，改用站點文字提示。", error);
    }
  }

  function render(snapshot, status) {
    renderSamples(snapshot, status);
    for (const [id, { button, item }] of targets) {
      const observed = snapshot?.observedSpeciesIds.includes(id) ?? false;
      button.toggleAttribute("data-observed", observed);
      button.setAttribute("aria-label", `觀測${item.nameZh}${observed ? "，已觀測" : ""}`);
    }
    if (!active) return;
    if (active.epoch !== session.getEpoch()) {
      delete active.retrySelected;
      active.epoch = session.getEpoch();
    }
    fields.observation.textContent = snapshot?.observedSpeciesIds.includes(active.item.id) ? "已辨識" : "尚未記錄";
    const selected = snapshot?.favoriteSpeciesIds.includes(active.item.id) ?? false;
    if (!canWrite(status) && document.activeElement === favorite) closeButtons[1].focus();
    favorite.disabled = !session.getEpoch() || !canWrite(status);
    favorite.setAttribute("aria-pressed", String(selected));
    favorite.classList.toggle("btn--primary", !selected);
    favorite.classList.toggle("btn--ghost", selected);
    fields.favoriteLabel.textContent = !snapshot ? "收藏尚未載入" : selected ? "已收藏・取消" : "加入收藏";
  }

  async function observe() {
    if (!active || !dialog.open) return;
    await session.dispatch({ type: "observeSpecies", speciesId: active.item.id });
  }

  async function openSpecies(button) {
    const target = targets.get(button.dataset.speciesId);
    if (target?.button !== button || dialog.open || active || sampling || samplePending || prompt.open) return;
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
    render(session.getSnapshot(), storageStatus);
    await observe();
  }

  for (const control of controls) {
    control.button.addEventListener("click", () => sample(control));
  }
  message.resume.addEventListener("click", () => prompt.close());
  prompt.addEventListener("close", restoreStation);
  for (const button of hotspots) {
    button.addEventListener("click", () => openSpecies(button));
  }
  async function setFavorite(selected) {
    if (!active || !dialog.open || active.pending) return;
    const target = active;
    target.pending = true;
    const result = await session.dispatch({
      type: "setFavorite", speciesId: target.item.id, selected,
    });
    target.pending = false;
    target.retrySelected = result.status === "storage-error" ? selected : undefined;
  }

  favorite.addEventListener("click", async () => {
    await setFavorite(favorite.getAttribute("aria-pressed") !== "true");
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
  let storageStatus;
  session.subscribe((snapshot, status) => {
    storageStatus = status;
    render(snapshot, status);
  });
  page.setAttribute("data-dive-ready", "");
  for (const button of hotspots) button.disabled = false;
}
