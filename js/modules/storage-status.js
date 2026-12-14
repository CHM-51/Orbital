const messages = {
  valid: "探索紀錄已儲存於此瀏覽器。",
  loading: "正在載入探索紀錄…",
  reset: "探索紀錄已重置。",
  unavailable: "無法載入探索紀錄，請重試。",
  invalid: "探索資料格式異常，原有資料已保留。",
  "unsupported-version": "此版本的探索資料尚不支援，原有資料已保留。",
  "no-locks": "此瀏覽器不支援 Web Locks，探索紀錄僅供閱讀。請使用支援的瀏覽器及安全連線。",
  quota: "本次操作尚未儲存，請重試。請先釋放瀏覽器儲存空間。",
};

export function canWrite(status) {
  return !["loading", "unavailable", "invalid", "unsupported-version", "no-locks"].includes(status);
}

export function bindStorageStatus(container, session, retry, { initialVisit = false } = {}) {
  const notice = document.createElement("p");
  notice.setAttribute("role", "status");
  notice.tabIndex = -1;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn--tech btn--ghost";
  button.textContent = retry ? "重試" : "重新讀取";
  const icon = document.createElement("span");
  icon.className = "btn__icon";
  icon.setAttribute("aria-hidden", "true");
  button.append(icon);
  container.replaceChildren(notice, button);
  button.addEventListener("click", async () => {
    if (button.disabled) return;
    button.disabled = true;
    try {
      notice.focus({ preventScroll: true });
      let ticket = session.getEpoch();
      if (initialVisit && !ticket && !session.getSnapshot()) {
        ticket = await session.recoverInitialVisit();
      } else {
        await session.refresh(Boolean(retry));
      }
      if (retry && ticket && ticket === session.getEpoch()) await retry();
    } catch (error) {
      console.error("重試探索操作失敗。", error);
      notice.textContent = "無法確認本次操作結果，請重試。";
      button.hidden = false;
    } finally {
      button.disabled = false;
    }
  });
  session.subscribe((snapshot, status) => {
    const normal = ["loading", "valid", "reset"].includes(status);
    const stale = snapshot && !normal && status !== "no-locks";
    const message = (messages[status] ?? "本次操作尚未儲存，請重試。")
      + (stale ? " 顯示上次確認的紀錄，尚未同步。" : "");
    if (notice.textContent !== message) notice.textContent = message;
    button.hidden = normal || status === "no-locks";
    if (button.hidden && document.activeElement === button) notice.focus();
  });
}
