import test from "node:test";
import assert from "node:assert/strict";
import { createSession } from "../js/core/exploration-session.js";
import { createStorage } from "../js/core/storage.js";
import { createExploration } from "../js/core/exploration.js";
import { bindStorageStatus } from "../js/modules/storage-status.js";

const event = { type: "visitDetail", planetId: "nova-07" };
const now = () => new Date(2026, 11, 14, 12);
const locks = { request: async (_, work) => work() };
const deny = () => { throw new Error("denied"); };

// 以輕量 DOM 驅動正式重試處理器，保存與任務判斷使用正式模組。
async function setup(t, { initial, read = false, write = false, lock = locks, clock = now } = {}) {
  let raw = initial ? JSON.stringify(initial) : null;
  const area = {
    getItem: () => read ? deny() : raw,
    setItem: (_, value) => { if (write) deny(); raw = value; },
  };
  const storage = createStorage(() => area);
  const session = createSession({ storage, locks: lock, now: clock });
  const results = [];
  const doc = globalThis.document;
  globalThis.document = { createElement: () => ({
    setAttribute() {}, append() {}, focus() {},
    addEventListener(type, fn) { this[type] = fn; },
  }) };
  t.after(() => {
    if (doc) globalThis.document = doc;
    else delete globalThis.document;
  });
  let button;
  bindStorageStatus({ replaceChildren(_, action) { button = action; } }, session, async () => {
    results.push(await session.dispatch(event));
  }, { initialVisit: true });
  await session.ready;
  return {
    session, storage, button, results,
    restore() { read = write = false; },
    block() { write = true; },
    other: () => createSession({ storage, locks, now }),
  };
}

function oneDaily({ storage, results }) {
  const { snapshot } = storage.read();
  assert.deepEqual(Object.keys(snapshot.rewards), ["daily:daily-file:2026-12-14"]);
  assert.equal(Object.values(snapshot.rewards)[0].xp, 100);
  assert.equal(results.flatMap((r) => r.newRewardIds).length, 1);
  assert.deepEqual(results.flatMap((r) => r.newAchievementIds), []);
}

const legacy = createExploration().dispatch({ type: "observeSpecies", speciesId: "echo-veil-ray" }).snapshot;
for (const [label, options] of [
  ["缺鍵拒寫", { write: true }],
  ["首次拒讀", { read: true }],
  ["v1 遷移拒寫", { initial: legacy, write: true }],
]) {
  test(label + "後手動恢復並重判每日", async (t) => {
    const page = await setup(t, options);
    assert.equal(page.session.getEpoch(), null);
    await page.button.click();
    assert.equal(page.button.disabled, false);
    assert.equal(page.button.hidden, false);
    assert.equal(page.results.length, 0);
    page.restore();
    await page.button.click();
    oneDaily(page);
    if (options.initial) assert.deepEqual(page.storage.read().snapshot.observedSpeciesIds, legacy.observedSpeciesIds);
  });
}

test("原有世代拒寫，同世代可重試，連點與重送不加分", async (t) => {
  const page = await setup(t);
  const epoch = page.session.getEpoch();
  page.block();
  assert.equal((await page.session.dispatch(event)).status, "storage-error");
  page.restore();
  await Promise.all([page.button.click(), page.button.click()]);
  assert.equal(page.results.length, 1);
  await page.session.dispatch(event);
  oneDaily(page);
  assert.equal(page.session.getEpoch(), epoch);
});

test("原有世代已重置，舊操作不重試", async (t) => {
  const page = await setup(t);
  page.block();
  await page.session.dispatch(event);
  page.restore();
  await page.other().reset();
  await page.button.click();
  assert.equal(page.results.length, 0);
  assert.deepEqual(page.storage.read().snapshot.rewards, {});
});

test("首次恢復等待鎖時另一頁重置，即使沒有通知也不發獎", async (t) => {
  let release;
  const lock = { request: (_, work) => new Promise((resolve) => { release = () => resolve(work()); }) };
  const page = await setup(t, { read: true, lock });
  page.restore();
  const pending = page.button.click();
  const other = page.other();
  await other.ready;
  await other.reset();
  release();
  await pending;
  assert.equal(page.session.getEpoch(), other.getEpoch());
  assert.equal(page.results.length, 0);
  assert.deepEqual(page.storage.read().snapshot.rewards, {});
});

test("初始化曾缺鍵，手動恢復前已出現新世代，只同步", async (t) => {
  const page = await setup(t, { write: true });
  page.restore();
  await page.other().reset();
  await page.button.click();
  assert.equal(page.results.length, 0);
  assert.deepEqual(page.storage.read().snapshot.rewards, {});
});

test("不支援 Web Locks，手動重試仍唯讀", async (t) => {
  const page = await setup(t, { lock: null });
  await page.button.click();
  assert.equal(page.results.length, 0);
  assert.equal(page.storage.read().status, "missing");
});

test("首次失敗後被動同步及換代只回填，不送造訪", async (t) => {
  const page = await setup(t, { read: true });
  page.restore();
  await page.session.refresh(true);
  await page.other().reset();
  await page.session.syncExternal();
  assert.equal(page.results.length, 0);
  assert.deepEqual(page.storage.read().snapshot.rewards, {});
});

test("拒讀後恢復既有 v2，以重試當下的本機日期判定", async (t) => {
  const initial = {
    version: 2, epoch: crypto.randomUUID(),
    snapshot: createExploration({ now }).dispatch(event).snapshot,
  };
  let day = 14;
  const page = await setup(t, { initial, read: true, clock: () => new Date(2026, 11, day, 0, 1) });
  day++;
  page.restore();
  await page.button.click();
  const data = page.storage.read();
  assert.equal(data.epoch, initial.epoch);
  assert.deepEqual(page.results[0].newRewardIds, ["daily:daily-file:2026-12-15"]);
  assert.deepEqual(Object.keys(data.snapshot.rewards), ["daily:daily-file:2026-12-14", "daily:daily-file:2026-12-15"]);
});

test("首次恢復成功但每日寫入仍失敗，可在同世代再次手動重試", async (t) => {
  const page = await setup(t, { read: true });
  page.restore();
  const save = page.storage.save;
  page.storage.save = (snapshot, epoch) => Object.keys(snapshot.rewards).length ? "quota" : save(snapshot, epoch);
  await page.button.click();
  assert.equal(page.results[0].reason, "quota");
  assert.equal(page.button.hidden, false);
  assert.equal(page.button.disabled, false);
  assert.deepEqual(page.storage.read().snapshot.rewards, {});
  page.storage.save = save;
  await page.button.click();
  oneDaily(page);
});
