import { missions, iceEcho, dailyFile } from "../data/missions.js";
import { planets } from "../data/planets.js";
import { getSnapshot, subscribe, localDate, rewardKey } from "../core/exploration.js";

function historyRow(record) {
  const mission = missions.find((item) => item.id === record.missionId);
  const target = planets.find((item) => item.id === record.targetId);
  const row = document.createElement("li");
  const date = document.createElement("time");
  date.dateTime = record.localDate;
  date.textContent = record.localDate.replaceAll("-", ".");
  const title = document.createElement("b");
  title.textContent = mission.title;
  const code = document.createElement("span");
  code.lang = "en";
  code.textContent = target.code;
  const xp = document.createElement("strong");
  xp.lang = "en";
  xp.textContent = `+${record.xp} XP`;
  row.append(date, title, code, xp);
  return row;
}

export function initMissions() {
  const page = document.querySelector(".missions");
  if (!page || page.hasAttribute("data-missions-ready")) return;
  const investigation = page.querySelector(`[data-mission-id="${iceEcho.id}"]`);
  const badge = investigation?.querySelector(".badge");
  const count = investigation?.querySelector("[data-count]");
  const daily = page.querySelector(`[data-mission-id="${dailyFile.id}"] [data-count]`);
  const list = page.querySelector(".history__records");
  const empty = page.querySelector(".history__empty");
  if (!badge || !count || !daily || !list || !empty) return;

  function render({ sampledStationIds, rewards }) {
    const done = sampledStationIds.length;
    const total = iceEcho.stationIds.length;
    badge.textContent = done === total ? "已完成" : done ? "進行中" : "尚未開始";
    count.textContent = `進度　${done} / ${total}`;
    const visited = Object.hasOwn(rewards, rewardKey(dailyFile, localDate()));
    daily.textContent = `今日進度　${visited ? 1 : 0} / 1`;
    const records = Object.values(rewards).sort((a, b) => b.completedAt.localeCompare(a.completedAt));
    empty.hidden = records.length > 0;
    list.replaceChildren(...records.map(historyRow));
  }

  subscribe(render);
  window.addEventListener("pageshow", () => render(getSnapshot()));
  render(getSnapshot());
  page.setAttribute("data-missions-ready", "");
}
