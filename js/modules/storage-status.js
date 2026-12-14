const messages = {
  valid: "探索紀錄已儲存於此瀏覽器。",
  missing: "探索紀錄將儲存於此瀏覽器。",
  reset: "探索紀錄已重置。",
  unavailable: "無法載入探索紀錄，請重試。",
  invalid: "探索資料格式異常，原有資料已保留。",
  "unsupported-version": "此版本的探索資料尚不支援，原有資料已保留。",
  "no-locks": "此瀏覽器不支援 Web Locks，探索紀錄僅供閱讀。請使用支援的瀏覽器及安全連線。",
  "remove-error": "重置失敗，請重新確認重置。",
  quota: "本次操作尚未儲存，請重試。請先釋放瀏覽器儲存空間。",
};

export function canWrite(status) {
  return !["unavailable", "invalid", "unsupported-version", "no-locks"].includes(status);
}

export function bindStorageStatus(container, session, retry) {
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
    notice.focus({ preventScroll: true });
    session.refresh();
    if (retry) await retry();
    button.disabled = false;
  });
  session.subscribe((snapshot, status) => {
    const normal = ["missing", "valid", "reset"].includes(status);
    const stale = snapshot && !normal && status !== "no-locks";
    const message = (messages[status] ?? "本次操作尚未儲存，請重試。")
      + (stale ? " 顯示上次確認的紀錄，尚未同步。" : "");
    if (notice.textContent !== message) notice.textContent = message;
    button.hidden = normal || status === "no-locks" || status === "remove-error";
    if (button.hidden && document.activeElement === button) notice.focus();
  });
}
