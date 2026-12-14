import { missions, iceEcho, dailyFile, rewardKey } from "../data/missions.js";
import { planets } from "../data/planets.js";
import { getSnapshot, subscribe, localDate } from "../core/exploration.js";
import { deriveProgress, levels } from "../core/progress.js";

const formatXp = (value) => value.toLocaleString("en-US");
const levelLabel = (level) => `LV.${String(level).padStart(2, "0")}`;

function renderProfile(fields, ranks, progress) {
  const { level, title, totalXp, completedMissionCount, nextThreshold, earnedXp, requiredXp } = progress;
  const maxLevel = nextThreshold === null;
  fields.title.textContent = title;
  fields.summary.textContent = `${levelLabel(level)}｜已完成 ${completedMissionCount} 項任務`;
  fields.total.textContent = maxLevel
    ? `${formatXp(totalXp)} XP`
    : `${formatXp(totalXp)} / ${formatXp(nextThreshold)} XP`;
  fields.next.textContent = maxLevel
    ? "已達最高等級"
    : `距離 ${levelLabel(level + 1)} 還差 ${formatXp(progress.remainingXp)} XP`;
  fields.bar.max = maxLevel ? 1 : requiredXp;
  fields.bar.value = maxLevel ? 1 : earnedXp;
  fields.bar.textContent = `${Math.floor(progress.ratio * 100)}%`;
  fields.bar.setAttribute("aria-label", maxLevel ? "本級經驗值，已達最高等級" : "本級經驗值");
  fields.current.textContent = maxLevel ? "MAX LEVEL" : `本級進度　${earnedXp} / ${requiredXp} XP`;
  for (const rank of ranks) {
    if (Number(rank.dataset.level) === level) rank.setAttribute("aria-current", "step");
    else rank.removeAttribute("aria-current");
  }
}

function renderAchievements(cards, counter, achievements) {
  let unlocked = 0;
  for (const { id, badge, record } of cards) {
    const state = achievements[id];
    if (state.unlocked) {
      unlocked++;
      badge.textContent = "已解鎖";
      const date = document.createElement("time");
      date.dateTime = state.completedDate;
      date.textContent = state.completedDate.replaceAll("-", ".");
      record.replaceChildren("完成於 ", date);
    } else {
      badge.textContent = state.count ? "進行中" : "未解鎖";
      record.textContent = `解鎖進度　${state.count} / ${state.goal}`;
    }
  }
  counter.textContent = `${unlocked} / ${cards.length} 已解鎖`;
}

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

  const fields = {
    title: page.querySelector("[data-rank-title]"),
    summary: page.querySelector("[data-rank-summary]"),
    total: page.querySelector("[data-total-xp]"),
    next: page.querySelector("[data-next-rank]"),
    current: page.querySelector("[data-rank-xp]"),
    bar: page.querySelector("progress[data-rank-progress]"),
  };
  const ranks = [...page.querySelectorAll(".profile__ranks [data-level]")];
  if (Object.values(fields).some((field) => !field) || ranks.length !== levels.length) return;
  if (!levels.every(({ level }) => ranks.some((rank) => rank.dataset.level === String(level)))) return;

  const counter = page.querySelector(".achievements__count");
  const cards = [...page.querySelectorAll("[data-achievement-id]")].map((card) => ({
    id: card.dataset.achievementId,
    badge: card.querySelector(".badge"),
    record: card.querySelector(".achievement__record"),
  }));
  const ids = Object.keys(deriveProgress(getSnapshot()).achievements);
  if (!counter || cards.length !== ids.length || cards.some((card) => !card.badge || !card.record)) return;
  if (!ids.every((id) => cards.some((card) => card.id === id))) return;

  function render(snapshot) {
    const { sampledStationIds, rewards } = snapshot;
    const progress = deriveProgress(snapshot);
    renderProfile(fields, ranks, progress);
    renderAchievements(cards, counter, progress.achievements);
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
