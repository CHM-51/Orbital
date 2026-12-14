export const stations = [
  { id: "surface", name: "冰潮裂谷", depth: 0 },
  { id: "drift", name: "浮光帶", depth: 280 },
  { id: "vents", name: "玄煙熱泉群", depth: 1420 },
];

export const missions = [
  {
    id: "ice-echo", title: "追查冰下回聲", targetId: "nova-07",
    availability: "open", repeat: "once", rewardXp: 300,
    stationIds: stations.map((station) => station.id),
  },
  {
    id: "lava-boundary", title: "丈量熔流邊界", targetId: "elysia",
    availability: "locked", repeat: "once", rewardXp: 240, stationIds: [],
  },
  {
    id: "plateau-ruins", title: "比對高原遺構", targetId: "veran",
    availability: "locked", repeat: "once", rewardXp: 260, stationIds: [],
  },
  {
    id: "daily-file", title: "每日瀏覽星球檔案", targetId: "nova-07",
    availability: "open", repeat: "daily", rewardXp: 100, stationIds: [],
  },
];

export const iceEcho = missions.find((mission) => mission.id === "ice-echo");
export const dailyFile = missions.find((mission) => mission.id === "daily-file");

export function rewardKey(mission, date) {
  return mission.repeat === "daily" ? `daily:${mission.id}:${date}` : `mission:${mission.id}`;
}
