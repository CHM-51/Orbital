import test from "node:test";
import assert from "node:assert/strict";
import { createStorage, storageKey } from "../js/core/storage.js";
import { createSession } from "../js/core/exploration-session.js";
import { createExploration } from "../js/core/exploration.js";

const visit = { type: "visitDetail", planetId: "nova-07" };
const sample = (stationId) => ({ type: "sampleStation", stationId });
const now = () => new Date("2024-02-29T12:00:00.000Z");
const locks = { request: async (name, work) => {
  assert.equal(name, "orbital.exploration.write");
  return work();
} };
function fixture(raw) {
  const items = new Map([["other", "keep"]]);
  if (raw !== undefined) items.set(storageKey, raw);
  const area = {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => items.set(key, value),
    removeItem: (key) => items.delete(key),
  };
  const storage = createStorage(() => area);
  const session = createSession({ storage, locks, now });
  return { items, area, storage, session };
}

const core = createExploration({ now });
const empty = core.getSnapshot();
core.dispatch(visit);
for (const station of ["vents", "surface", "drift"]) core.dispatch(sample(station));
const full = core.getSnapshot();
const key = "mission:ice-echo";
const daily = Object.keys(full.rewards).find((id) => id.startsWith("daily:"));
const deny = () => { throw new Error("denied"); };

test("缺鍵只提供空快照", () => {
  const { storage, session, items } = fixture();
  assert.equal(storage.read().status, "missing");
  assert.deepEqual(session.getSnapshot(), empty);
  assert.equal(items.size, 1);
});

test("保存後重讀，收藏可獨立於觀測", () => {
  const { storage } = fixture();
  const snapshot = { ...full, favoriteSpeciesIds: ["echo-veil-ray"] };
  assert.equal(storage.save(snapshot), "saved");
  assert.deepEqual(storage.read(), { status: "valid", snapshot });
});

for (const [label, change] of [
  ["缺少欄位", (s) => delete s.observedSpeciesIds],
  ["額外欄位", (s) => s.totalXp = 400],
  ["錯誤版本型別", (s) => s.version = "1"],
  ["重複站點", (s) => s.sampledStationIds[1] = "vents"],
  ["未知站點", (s) => s.sampledStationIds[1] = "x"],
  ["非法生物", (s) => s.observedSpeciesIds.push("toString")],
  ["重複收藏", (s) => s.favoriteSpeciesIds.push("echo-veil-ray", "echo-veil-ray")],
  ["非陣列", (s) => s.favoriteSpeciesIds = {}],
  ["首次採樣順序", (s) => s.firstSample.stationId = "surface"],
  ["缺首次採樣", (s) => s.firstSample = null],
  ["零站有首次紀錄", (s) => { s.sampledStationIds = []; delete s.rewards[key]; }],
  ["非閏年", (s) => s.firstSample.localDate = "2023-02-29"],
  ["不存在月底", (s) => s.rewards[key].localDate = "2024-04-31"],
  ["非法 UTC 日期", (s) => s.firstSample.completedAt = "2024-02-30T00:00:00.000Z"],
  ["非法 UTC 時間", (s) => s.rewards[key].completedAt = "2024-02-29T24:00:00Z"],
  ["錯誤 XP", (s) => s.rewards[daily].xp = 300],
  ["錯誤獎勵鍵", (s) => s.rewards.bad = s.rewards[key]],
  ["每日鍵日期不符", (s) => s.rewards[daily].localDate = "2000-01-01"],
  ["錯誤目標", (s) => s.rewards[key].targetId = "veran"],
  ["非物件獎勵", (s) => s.rewards[key] = null],
  ["未知欄位", (s) => s.rewards[key].extra = true],
  ["未開放任務", (s) => s.rewards["mission:lava-boundary"] = {
    ...s.rewards[key], missionId: "lava-boundary", targetId: "elysia", xp: 240,
  }],
  ["三站缺獎", (s) => delete s.rewards[key]],
  ["兩站多獎", (s) => s.sampledStationIds.pop()],
]) {
  test(label, async () => {
    const bad = structuredClone(full);
    change(bad);
    const raw = JSON.stringify(bad);
    const { storage, session, items } = fixture(raw);
    assert.equal(storage.read().status, "invalid");
    assert.equal(storage.save(bad), "invalid");
    assert.equal((await session.dispatch(visit)).status, "storage-error");
    assert.equal(items.get(storageKey), raw);
    assert.equal(session.getSnapshot(), null);
  });
}

test("損壞 JSON、錯誤根型別與未知版本不覆寫", async () => {
  for (const raw of ["{", "null", "[]", "42", '"x"', '{"version":2}']) {
    const { session, items, storage } = fixture(raw);
    assert.equal(storage.read().status, raw.includes("version") ? "unsupported-version" : "invalid");
    await session.dispatch(visit);
    assert.equal(items.get(storageKey), raw);
  }
});

test("閏日、時區跨日與時鐘逆序保留原始資料，重讀不重發", async () => {
  const snapshot = structuredClone(full);
  snapshot.firstSample.localDate = "2024-02-29";
  snapshot.firstSample.completedAt = "2024-03-01T03:00:00.000Z";
  const { session } = fixture(JSON.stringify(snapshot));
  session.refresh();
  session.refresh();
  assert.deepEqual(session.getSnapshot(), snapshot);
  const result = await session.dispatch(sample("drift"));
  assert.deepEqual(result.newAchievementIds, []);
  assert.deepEqual(result.newRewardIds, []);
});

test("介面及讀取被拒", async () => {
  assert.equal(createStorage(deny).read().status, "unavailable");
  const { area, session } = fixture();
  area.getItem = deny;
  assert.equal((await session.dispatch(visit)).reason, "unavailable");
});

test("拒寫與超額時不發布候選狀態，重試只發一次", async () => {
  const { session, area } = fixture();
  await session.dispatch(sample("surface"));
  await session.dispatch(sample("drift"));
  const before = session.getSnapshot();
  const save = area.setItem;
  const seen = [];
  session.subscribe((snapshot) => seen.push(snapshot));
  for (const reason of ["write-error", "quota"]) {
    area.setItem = reason === "quota" ? () => { throw new DOMException("", "QuotaExceededError"); } : deny;
    const result = await session.dispatch(sample("vents"));
    assert.equal(result.reason, reason);
    assert.deepEqual(result.newRewardIds, []);
    assert.deepEqual(result.newAchievementIds, []);
    assert.ok(seen.every((snapshot) => snapshot === before));
  }
  area.setItem = save;
  assert.deepEqual((await session.dispatch(sample("vents"))).newRewardIds, [key]);
  assert.equal((await session.dispatch(sample("vents"))).status, "unchanged");
});

test("重置失敗不發布空值，成功只移除專案鍵", async () => {
  const { session, area, items } = fixture(JSON.stringify(full));
  const remove = area.removeItem;
  area.removeItem = deny;
  assert.equal((await session.reset()).reason, "remove-error");
  assert.deepEqual(session.getSnapshot(), full);
  area.removeItem = remove;
  await session.reset();
  assert.deepEqual(session.getSnapshot(), empty);
  assert.deepEqual([...items], [["other", "keep"]]);
});

test("等待鎖時另一頁重置，舊事件不復活", async () => {
  const { storage, session, items } = fixture(JSON.stringify(full));
  let resume;
  const waiting = createSession({ storage, locks: { request: (_, work) => new Promise((resolve) => {
    resume = () => resolve(work());
  }) } });
  const pending = waiting.dispatch(visit);
  await session.reset();
  resume();
  assert.equal((await pending).reason, "stale");
  assert.equal(items.has(storageKey), false);
});

test("無鎖時唯讀", async () => {
  const { storage } = fixture(JSON.stringify(full));
  const session = createSession({ storage });
  assert.equal((await session.reset()).reason, "no-locks");
  assert.equal((await session.dispatch(visit)).reason, "no-locks");
  assert.deepEqual(session.getSnapshot(), full);
});

test("清除後立即建立新進度，尚未收到通知的舊頁不得重放", async () => {
  const { session, storage } = fixture(JSON.stringify(full));
  const other = createSession({ storage, locks, now });
  await other.reset();
  await other.dispatch(sample("surface"));
  assert.equal((await session.dispatch(visit)).reason, "stale");
  assert.deepEqual(session.getSnapshot(), other.getSnapshot());
  assert.deepEqual(storage.read().snapshot, other.getSnapshot());
});

test("初次 pageshow 重讀不能隱藏每日提交失敗", async () => {
  const { session, area } = fixture();
  let status;
  session.subscribe((_, reason) => { status = reason; });
  area.setItem = deny;
  await session.dispatch(visit);
  session.refresh(false, true);
  assert.equal(status, "write-error");
  assert.deepEqual(session.getSnapshot(), empty);
});
