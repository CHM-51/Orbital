import { iceEcho, missions, rewardKey } from "../data/missions.js";

export const levels = [
  { level: 1, title: "見習觀測員", threshold: 0 },
  { level: 2, title: "軌道巡查員", threshold: 200 },
  { level: 3, title: "星域調查員", threshold: 500 },
  { level: 4, title: "深空領航員", threshold: 1000 },
  { level: 5, title: "星際開拓者", threshold: 1800 },
];

export function deriveLevel(totalXp) {
  if (!Number.isSafeInteger(totalXp) || totalXp < 0) throw new RangeError("XP 必須是非負整數");
  const current = levels.findLast((rank) => totalXp >= rank.threshold);
  const next = levels.find((rank) => rank.threshold > totalXp);
  const earnedXp = totalXp - current.threshold;
  const requiredXp = next ? next.threshold - current.threshold : null;
  return {
    ...current,
    earnedXp,
    requiredXp,
    nextThreshold: next?.threshold ?? null,
    remainingXp: next ? next.threshold - totalXp : 0,
    ratio: next ? earnedXp / requiredXp : 1,
  };
}

// 核心快照以獎勵鍵去重。只計入已開放、鍵值與任務定義相符的紀錄。
function validRewards(rewards) {
  return Object.entries(rewards)
    .filter(([key, record]) => {
      const mission = missions.find((item) => item.id === record.missionId);
      return mission?.availability === "open" && record.targetId === mission.targetId
        && record.xp === mission.rewardXp && key === rewardKey(mission, record.localDate);
    })
    .map(([, record]) => record);
}

function achievement(count, goal, date) {
  const unlocked = count === goal && Boolean(date);
  return { count, goal, unlocked, completedDate: unlocked ? date : null };
}

export function deriveAchievements(snapshot) {
  const { firstSample, sampledStationIds, rewards } = snapshot;
  const samples = iceEcho.stationIds.filter((id) => sampledStationIds.includes(id));
  const first = firstSample && samples.includes(firstSample.stationId);
  const investigations = validRewards(rewards).filter((record) => (
    ["ice-echo", "lava-boundary", "plateau-ruins"].includes(record.missionId)
  ));
  const worlds = new Set(investigations.map((record) => record.targetId));
  const echo = investigations.find((record) => record.missionId === iceEcho.id);
  const latest = investigations.sort((a, b) => b.completedAt.localeCompare(a.completedAt))[0];
  return {
    "first-contact": achievement(first ? 1 : 0, 1, firstSample?.localDate),
    "deep-echo": achievement(samples.length, iceEcho.stationIds.length, echo?.localDate),
    "three-worlds": achievement(worlds.size, 3, latest?.localDate),
  };
}

export function getNewAchievements(previous, current) {
  const before = deriveAchievements(previous);
  const after = deriveAchievements(current);
  return Object.keys(after).filter((id) => !before[id].unlocked && after[id].unlocked);
}

export function deriveProgress(snapshot) {
  const records = validRewards(snapshot.rewards);
  const totalXp = records.reduce((sum, record) => sum + record.xp, 0);
  return {
    totalXp,
    completedMissionCount: records.length,
    ...deriveLevel(totalXp),
    achievements: deriveAchievements(snapshot),
  };
}
