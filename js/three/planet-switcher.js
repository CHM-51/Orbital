import { getPlanetConfig } from "./planet-configs.js";
import { createPlanetInstance } from "./planet-scene.js";

const order = ["nova-07", "elysia", "veran"];

export function createPlanetSwitcher({ requestDraw, activate, onFailure, debug }) {
  let current = null;
  let target = null;
  let state = "idle";
  let count = 0;

  function setState(next) {
    state = next;
    debug?.setSwitch(state, current, target, count);
  }

  function cancelTarget() {
    target?.dispose();
    target = null;
  }

  function fail(error) {
    cancelTarget();
    setState("idle");
    onFailure(error, Boolean(current));
  }

  function select(config) {
    if (state === "disposed" || config.status === "pending" || target?.config.id === config.id) return;
    cancelTarget();
    if (current?.config.id === config.id) {
      if (state !== "idle") setState("idle");
      return;
    }

    const timing = debug?.track(config);
    const next = createPlanetInstance(config);
    target = next;
    next.timing = timing;
    setState("loading");
    // 實例本身作為請求識別，A → B → A 也不會接收前一次 A 的回應。
    next.planet.load(() => {
      if (next === target && next.planet.ready && state === "loading") {
        setState("transitioning");
      }
      if (next === current || (next === target && next.planet.ready)) requestDraw();
    }, (error) => {
      if (target === next) fail(error);
    }, debug ? (success) => {
      next.timing.textureSettled(success);
      if (!success && next === current) requestDraw();
    } : undefined);
  }

  function step(direction) {
    if (state === "disposed") return;
    const index = order.indexOf((target ?? current)?.config.id);
    select(getPlanetConfig(order[(index + direction + order.length) % order.length]));
  }

  // 在同一幀試繪，失敗時呼叫端仍可立即重繪原星球。
  function present(render) {
    if (state !== "transitioning") return false;
    try {
      render(target);
    } catch (error) {
      fail(error);
      return false;
    }
    const previous = current;
    current = target;
    target = null;
    if (previous) count++;
    // 新星球已成功繪製，啟用回呼失敗也不能留下舊資源或中斷渲染迴圈。
    try {
      activate(current);
    } catch (error) {
      console.warn("星球已切換，但啟用回呼發生錯誤。", error);
    } finally {
      previous?.dispose();
      if (state === "transitioning") setState("idle");
    }
    return true;
  }

  function dispose() {
    if (state === "disposed") return;
    cancelTarget();
    current?.dispose();
    current = null;
    setState("disposed");
  }

  return {
    select, step, present, dispose,
    get current() { return current; },
    get state() { return state; },
  };
}
