import test from "node:test";
import assert from "node:assert/strict";
import { createExploration } from "../js/core/exploration.js";
import { deriveLevel, deriveProgress, deriveAchievements, getNewAchievements } from "../js/core/progress.js";

const visit = { type: "visitDetail", planetId: "nova-07" };
const sample = (stationId) => ({ type: "sampleStation", stationId });
const stations = ["surface", "drift", "vents"];

for (const [level, title, threshold, next, cases] of [
  [1, "見習觀測員", 0, 200, [0, 1, 199]],
  [2, "軌道巡查員", 200, 500, [200, 201, 399, 400, 499]],
  [3, "星域調查員", 500, 1000, [500, 501, 580, 999]],
  [4, "深空領航員", 1000, 1800, [1000, 1001, 1799]],
  [5, "星際開拓者", 1800, null, [1800, 1801, 2500]],
]) {
  for (const xp of cases) {
    test(`${xp} XP → ${title}`, () => {
      assert.deepEqual(deriveLevel(xp), {
        level, title, threshold, nextThreshold: next,
        earnedXp: xp - threshold,
        requiredXp: next === null ? null : next - threshold,
        remainingXp: next === null ? 0 : next - xp,
        ratio: next === null ? 1 : (xp - threshold) / (next - threshold),
      });
    });
  }
}

test("XP 與完成數只計唯一任務獎勵", () => {
  let clock = new Date(2026, 11, 14, 23, 59);
  const { dispatch, getSnapshot } = createExploration({ now: () => clock });
  function verify(xp, count, worlds) {
    const result = deriveProgress(getSnapshot());
    assert.equal(result.totalXp, xp);
    assert.equal(result.completedMissionCount, count);
    assert.equal(result.achievements["three-worlds"].count, worlds);
    assert.equal(result.achievements["three-worlds"].unlocked, false);
  }
  verify(0, 0, 0);
  for (const type of ["observeSpecies", "setFavorite"]) {
    dispatch({ type, speciesId: "echo-veil-ray", selected: true });
  }
  verify(0, 0, 0);
  dispatch(visit);
  dispatch(visit);
  verify(100, 1, 0);
  assert.equal(deriveAchievements(getSnapshot())["first-contact"].count, 0);
  for (const id of stations.slice(0, 2)) {
    dispatch(sample(id));
    verify(100, 1, 0);
  }
  dispatch(sample("vents"));
  verify(400, 2, 1);
  clock = new Date(2026, 11, 15, 0, 1);
  assert.deepEqual(dispatch(visit).newAchievementIds, []);
  verify(500, 3, 1);
});

for (const first of stations) {
  test(`${first} 首次採樣只讀取一次時鐘，跨日後保留原始日期`, () => {
    const start = new Date(2026, 11, 14, 23, 59);
    let calls = 0;
    const store = createExploration({
      now: () => ++calls === 1 ? start : new Date(2026, 11, 15, 0, 1),
    });
    const changes = [];
    store.subscribe((state) => changes.push(state));
    store.dispatch(sample("invalid"));
    assert.equal(store.getSnapshot().firstSample, null);
    store.dispatch(sample(first));
    assert.equal(calls, 1);
    assert.deepEqual(changes[0].firstSample, {
      stationId: first, localDate: "2026-12-14", completedAt: start.toISOString(),
    });
    assert.throws(() => { changes[0].firstSample.stationId = "bad"; }, TypeError);
    for (const id of stations) store.dispatch(sample(id));
    for (const [index, state] of changes.entries()) {
      const badges = deriveAchievements(state);
      assert.equal(badges["first-contact"].completedDate, "2026-12-14");
      assert.equal(badges["deep-echo"].count, index + 1);
      assert.equal(badges["deep-echo"].unlocked, index === 2);
      assert.equal(badges["deep-echo"].completedDate, index === 2 ? "2026-12-15" : null);
      assert.equal(deriveProgress(state).totalXp, index === 2 ? 300 : 0);
    }
    assert.equal(changes.length, 3);
  });
}

test("初始化與重複推導不修改快照、不通知或發獎", () => {
  const store = createExploration();
  for (const id of stations) store.dispatch(sample(id));
  const initial = store.getSnapshot();
  const copy = structuredClone(initial);
  const restored = createExploration({ initial });
  restored.subscribe(() => assert.fail("不應通知"));
  assert.deepEqual(deriveProgress(initial), deriveProgress(restored.getSnapshot()));
  assert.deepEqual(getNewAchievements(initial, restored.getSnapshot()), []);
  assert.deepEqual(restored.dispatch(sample("surface")).newAchievementIds, []);
  assert.deepEqual(initial, copy);
  assert.deepEqual(restored.getSnapshot(), copy);
});

test("未開放任務及非正式獎勵鍵不計入三境行者或 XP", () => {
  const store = createExploration();
  for (const id of stations) store.dispatch(sample(id));
  const state = store.getSnapshot();
  const record = state.rewards["mission:ice-echo"];
  const rewards = {
    ...state.rewards, duplicate: record,
    "mission:lava-boundary": { ...record, missionId: "lava-boundary", targetId: "elysia", xp: 240 },
    "mission:plateau-ruins": { ...record, missionId: "plateau-ruins", targetId: "veran", xp: 260 },
  };
  assert.deepEqual(deriveProgress({ ...state, rewards }), deriveProgress(state));
  assert.equal(deriveAchievements(state)["three-worlds"].count, 1);
});
