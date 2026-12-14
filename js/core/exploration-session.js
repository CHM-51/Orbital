import { createExploration } from "./exploration.js";
import { createStorage } from "./storage.js";

const writeLock = "orbital.exploration.write";
const readable = (status) => status === "valid" || status === "missing";

// 收藏可取消。其他事實在同一輪探索只會增加，遺失代表資料已被取代。
function lostFacts(before, after) {
  if (!before || !after) return false;
  return before.sampledStationIds.some((id, index) => after.sampledStationIds[index] !== id)
    || before.observedSpeciesIds.some((id) => !after.observedSpeciesIds.includes(id))
    || before.firstSample && before.firstSample.completedAt !== after.firstSample?.completedAt
    || Object.entries(before.rewards).some(([id, record]) => after.rewards[id]?.completedAt !== record.completedAt);
}

export function createSession({ storage, locks, now }) {
  const listeners = new Set();
  let snapshot = null;
  let status;
  let generation = 0;
  let present = false;

  function publish(reason, next = snapshot) {
    snapshot = next;
    status = reason;
    for (const listener of listeners) {
      try {
        listener(snapshot, status);
      } catch (error) {
        // 訂閱者例外不能把已保存的交易誤報為鎖或儲存失敗。
        console.error("探索紀錄畫面更新失敗。", error);
      }
    }
  }

  function refresh(cleared = false, passive = false) {
    const data = storage.read();
    const removed = cleared || (present && data.status === "missing") || lostFacts(snapshot, data.snapshot);
    if (removed) generation++;
    if (!readable(data.status)) return publish(data.status);
    present = data.status === "valid";
    // 初次 pageshow 可能晚於每日任務提交，單純重讀不能冒充成功重試。
    const failed = passive && !removed && ["quota", "write-error", "lock-error"].includes(status);
    const reason = !locks?.request ? "no-locks" : failed ? status : data.status;
    publish(reason, createExploration({ initial: data.snapshot }).getSnapshot());
  }

  function failure(reason) {
    publish(reason);
    return { status: "storage-error", reason, snapshot, newRewardIds: [], newAchievementIds: [] };
  }

  async function submit(action, reset) {
    if (!locks?.request) return failure("no-locks");
    const ticket = generation;
    const hadData = present;
    try {
      return await locks.request(writeLock, () => {
        const data = storage.read();
        if (data.status === "unavailable") return failure(data.status);
        // 清除通知可能慢於鎖交接。原本有資料但鎖內缺鍵時也要作廢舊意圖。
        if (ticket !== generation || (hadData && data.status === "missing") || lostFacts(snapshot, data.snapshot)) {
          refresh();
          return { status: "rejected", reason: "stale", snapshot, newRewardIds: [], newAchievementIds: [] };
        }
        if (reset) {
          const result = storage.remove();
          if (result !== "removed") return failure(result);
          generation++;
          present = false;
          publish("reset", createExploration().getSnapshot());
          return { status: "updated", reason: "reset", snapshot, newRewardIds: [], newAchievementIds: [] };
        }
        if (!readable(data.status)) return failure(data.status);

        // 純核心只計算此次交易的候選結果，不訂閱、不對外發布中間狀態。
        const result = createExploration({ initial: data.snapshot, now }).dispatch(action);
        if (result.status === "updated") {
          const saved = storage.save(result.snapshot);
          if (saved !== "saved") return failure(saved);
        }
        present = data.status === "valid" || result.status === "updated";
        publish(present ? "valid" : "missing", result.snapshot);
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

  refresh();
  return {
    getSnapshot: () => snapshot,
    subscribe, refresh,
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
  storage.listen((cleared) => session.refresh(cleared, true));
  window.addEventListener("pageshow", () => session.refresh(false, true));
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) session.refresh(false, true);
  });
  return session;
}
