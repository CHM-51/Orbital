import test from "node:test";
import assert from "node:assert/strict";
import { createExploration } from "../js/core/exploration.js";

const visit = { type: "visitDetail", planetId: "nova-07" };
const sample = (stationId) => ({ type: "sampleStation", stationId });
const total = (snapshot) => Object.values(snapshot.rewards).reduce((sum, entry) => sum + entry.xp, 0);

const ids = ["surface", "drift", "vents"];
for (const first of ids) {
  for (const second of ids.filter((id) => id !== first)) {
    const order = [first, second, ids.find((id) => id !== first && id !== second)];
    test(order.join(" → "), () => {
      const { getSnapshot, subscribe, dispatch } = createExploration();
      const changes = [];
      subscribe((snapshot) => changes.push(snapshot));
      assert.equal(getSnapshot().firstSample, null);
      assert.deepEqual(getSnapshot().sampledStationIds, []);
      assert.deepEqual(getSnapshot().rewards, {});
      for (const [index, id] of order.entries()) {
        const result = dispatch(sample(id));
        assert.equal(result.status, "updated");
        assert.deepEqual(result.newRewardIds, index === 2 ? ["mission:ice-echo"] : []);
        assert.deepEqual(result.newAchievementIds, [["first-contact"], [], ["deep-echo"]][index]);
        assert.equal(changes[index].firstSample.stationId, first);
        assert.deepEqual(changes[index].firstSample, changes[0].firstSample);
        assert.deepEqual(changes[index].sampledStationIds, order.slice(0, index + 1));
        assert.equal(total(changes[index]), index === 2 ? 300 : 0);
        const duplicate = dispatch(sample(id));
        assert.equal(duplicate.status, "unchanged");
        assert.deepEqual(duplicate.newRewardIds, []);
        assert.deepEqual(duplicate.newAchievementIds, []);
      }
      assert.equal(dispatch(sample(order[2])).status, "unchanged");
      assert.equal(changes.length, 3);
      assert.equal(total(getSnapshot()), 300);
      assert.equal(total(createExploration({ initial: getSnapshot() }).getSnapshot()), 300);
    });
  }
}

test("本機跨日、同日重訪與日期回撥", () => {
  let clock = new Date(2026, 11, 14, 23, 59);
  const { dispatch, getSnapshot } = createExploration({ now: () => clock });
  assert.deepEqual(dispatch(visit).newRewardIds, ["daily:daily-file:2026-12-14"]);
  assert.equal(dispatch(visit).status, "unchanged");
  for (const id of ids) dispatch(sample(id));
  assert.equal(total(getSnapshot()), 400);
  clock = new Date(2026, 11, 15, 0, 1);
  assert.equal(total(getSnapshot()), 400);
  assert.deepEqual(dispatch(visit).newRewardIds, ["daily:daily-file:2026-12-15"]);
  clock = new Date(2026, 11, 14, 12);
  assert.equal(dispatch(visit).status, "unchanged");
  assert.equal(total(getSnapshot()), 500);
});

test("非法與未開放事件不改變狀態", () => {
  const { getSnapshot, dispatch, subscribe } = createExploration();
  const initial = getSnapshot();
  subscribe(() => assert.fail("意外通知"));
  for (const action of [
    null, [], {}, 1, sample("bad"), sample(1), { type: "observeSpecies", speciesId: "bad" },
    { type: "setFavorite", speciesId: "echo-veil-ray", selected: 1 },
    { ...visit, planetId: "elysia" }, { ...visit, planetId: "veran" },
    { type: "completeMission", missionId: "lava-boundary" },
    { type: "completeMission", missionId: "plateau-ruins" },
  ]) {
    assert.equal(dispatch(action).status, "rejected");
    assert.equal(getSnapshot(), initial);
    assert.equal(getSnapshot().firstSample, null);
  }
});

test("生物觀測、收藏與巢狀唯讀快照", () => {
  const { getSnapshot, dispatch } = createExploration();
  const speciesId = "echo-veil-ray";
  const observe = { type: "observeSpecies", speciesId };
  const favorite = { type: "setFavorite", speciesId, selected: true };
  assert.equal(dispatch(observe).status, "updated");
  assert.equal(dispatch(observe).status, "unchanged");
  assert.deepEqual(getSnapshot().favoriteSpeciesIds, []);
  assert.equal(dispatch(favorite).status, "updated");
  assert.equal(dispatch(favorite).status, "unchanged");
  dispatch({ ...favorite, selected: false });
  assert.deepEqual(getSnapshot().observedSpeciesIds, [speciesId]);
  assert.deepEqual(getSnapshot().favoriteSpeciesIds, []);
  assert.equal(total(getSnapshot()), 0);
  dispatch(visit);
  const state = getSnapshot();
  assert.throws(() => { state.version = 2; }, TypeError);
  assert.throws(() => state.sampledStationIds.push("surface"), TypeError);
  assert.throws(() => { state.rewards.fake = {}; }, TypeError);
  assert.throws(() => { Object.values(state.rewards)[0].xp = 0; }, TypeError);
  assert.equal(total(getSnapshot()), 100);
});
