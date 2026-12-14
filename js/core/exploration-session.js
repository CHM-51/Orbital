import { createExploration } from "./exploration.js";
import { createStorage } from "./storage.js";

const writeLock = "orbital.exploration.write";
const needsEpoch = (data) => data.status === "missing" || data.status === "legacy";

export function createSession({ storage, locks, now }) {
  const listeners = new Set();
  let snapshot = null;
  let epoch = null;
  let damagedRaw;
  let status = "loading";
  let initializing;
  let initialSource;
  let externalChange = false;

  function publish(reason, next = snapshot) {
    snapshot = next;
    status = reason;
    for (const listener of listeners) {
      try {
        listener(snapshot, status);
      } catch (error) {
        console.error("探索紀錄畫面更新失敗。", error);
      }
    }
  }

  function outcome(status, reason) {
    return { status, reason, snapshot, newRewardIds: [], newAchievementIds: [] };
  }

  function failure(reason) {
    publish(reason);
    return outcome("storage-error", reason);
  }

  // 僅在持有寫入鎖時呼叫。遷移及重置都不送出探索事件。
  function replace(initial, reason) {
    const next = createExploration({ initial }).getSnapshot();
    const nextEpoch = crypto.randomUUID();
    const saved = storage.save(next, nextEpoch);
    if (saved !== "saved") return failure(saved);
    epoch = nextEpoch;
    damagedRaw = undefined;
    publish(reason, next);
    return outcome("updated", reason);
  }

  function sync(data, passive = false) {
    const previous = epoch;
    epoch = data.epoch ?? null;
    damagedRaw = data.raw;
    if (!locks?.request && (needsEpoch(data) || epoch)) {
      publish("no-locks", createExploration({ initial: data.snapshot }).getSnapshot());
      return;
    }
    if (needsEpoch(data)) {
      replace(data.snapshot, "valid");
      return;
    }
    if (!epoch) {
      publish(data.status);
      return;
    }
    // 同世代的被動重讀不能掩蓋尚未成功的提交。
    const failed = passive && previous === epoch && ["quota", "write-error", "lock-error"].includes(status);
    publish(failed ? status : "valid", createExploration({ initial: data.snapshot }).getSnapshot());
  }

  async function initialize() {
    try {
      await locks.request(writeLock, () => sync(storage.read()));
    } catch {
      failure("lock-error");
    }
  }

  async function refresh(passive = false) {
    if (initializing) return initializing;
    const data = storage.read();
    initialSource ??= data.status;
    if (!needsEpoch(data) || !locks?.request) {
      sync(data, passive);
      return;
    }
    epoch = null;
    damagedRaw = undefined;
    publish("loading");
    initializing = initialize();
    await initializing;
    initializing = null;
  }

  // 只有正式詳細頁的首次手動重試可以從無世代恢復造訪資格。
  // 若等待期間另一頁已建立或重置紀錄，只同步，不把新世代當成本次造訪。
  async function recoverInitialVisit() {
    if (snapshot || initializing || externalChange || !locks?.request
      || !["missing", "legacy", "unavailable"].includes(initialSource)) {
      await refresh();
      return null;
    }
    const before = storage.read();
    try {
      return await locks.request(writeLock, () => {
        const current = storage.read();
        const unchanged = before.status === current.status && before.epoch === current.epoch;
        const eligible = initialSource === "unavailable" || initialSource === current.status;
        const first = !snapshot && !externalChange && unchanged && eligible;
        sync(current);
        return first ? epoch : null;
      });
    } catch {
      failure("lock-error");
      return null;
    }
  }

  async function submit(action, reset) {
    if (!locks?.request) return failure("no-locks");
    const ticket = epoch;
    const original = damagedRaw;
    // 壞檔僅可由使用者確認重置，且鎖內必須仍為同一份原文。
    if (!ticket && !(reset && original !== undefined)) return outcome("storage-error", status);
    try {
      return await locks.request(writeLock, () => {
        const data = storage.read();
        if (data.status === "unavailable") return failure(data.status);
        if (ticket ? data.epoch !== ticket : data.raw !== original) {
          sync(data);
          if (data.status === "invalid" || data.status === "unsupported-version") {
            return outcome("storage-error", data.status);
          }
          return outcome("rejected", "stale");
        }
        if (reset) return replace(undefined, "reset");

        const result = createExploration({ initial: data.snapshot, now }).dispatch(action);
        if (result.status === "updated") {
          const saved = storage.save(result.snapshot, ticket);
          if (saved !== "saved") return failure(saved);
        }
        epoch = ticket;
        damagedRaw = undefined;
        publish("valid", result.snapshot);
        return result;
      });
    } catch {
      return failure("lock-error");
    }
  }

  function subscribe(listener) {
    listeners.add(listener);
    listener(snapshot, status);
    return () => listeners.delete(listener);
  }

  return {
    ready: refresh(),
    getSnapshot: () => snapshot,
    getEpoch: () => epoch,
    subscribe, refresh, recoverInitialVisit,
    syncExternal() {
      externalChange = true;
      return refresh(true);
    },
    dispatch: (action) => submit({ ...action }, false),
    reset: () => submit(null, true),
  };
}

let session;
export function getSession() {
  if (session) return session;
  const storage = createStorage();
  let locks;
  try {
    locks = navigator.locks;
  } catch {
    // 受限瀏覽器保留唯讀模式。
  }
  session = createSession({ storage, locks });
  const sync = () => session.refresh(true);
  storage.listen(session.syncExternal);
  window.addEventListener("pageshow", sync);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) sync();
  });
  return session;
}
