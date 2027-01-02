import { getPlanetConfig } from "./planet-configs.js";
import { createPlanetInstance } from "./planet-scene.js";
import { createTransition, resetOrbit } from "./planet-transition.js";

const order = ["nova-07", "elysia", "veran"];

export function createPlanetSwitcher({ requestDraw, activate, onFailure, suspend, debug }) {
  let current = null;
  let target = null;
  let state = "idle";
  let count = 0;
  let direction = 1;
  let animation = null;
  let queued = null;

  function setState(next) {
    state = next;
    debug?.setSwitch(state, current, target, count);
  }

  function cancelTarget() {
    target?.dispose();
    target = null;
  }

  function fail(error) {
    if (animation) {
      resetOrbit(current);
      animation = null;
      suspend?.(false);
    }
    cancelTarget();
    setState("idle");
    onFailure(error, Boolean(current));
    runQueued();
  }

  function runQueued() {
    if (!queued) return;
    const next = queued;
    queued = null;
    select(next.config, next.direction);
  }

  function select(config, sign = 1) {
    if (state === "disposed" || config.status === "pending") return;
    if (animation) {
      queued = target.config.id === config.id ? null : { config, direction: sign };
      return;
    }
    if (target?.config.id === config.id) return;
    direction = sign;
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
    // 等已配置的貼圖成功或降級後再試繪，避免交會途中改變 Shader variant。
    let remaining = Object.values(config.textures).filter(Boolean).length;
    next.planet.load(() => {}, (error) => {
      if (target === next) fail(error);
    }, (success) => {
      timing?.textureSettled(success);
      remaining--;
      if (next === target && next.planet.ready && remaining === 0) {
        setState("transitioning");
        requestDraw();
      }
    });
  }

  function step(sign) {
    if (state === "disposed") return;
    const index = order.indexOf((queued ?? target ?? current)?.config.id);
    select(getPlanetConfig(order[(index + sign + order.length) % order.length]), sign);
  }

  // 在同一幀試繪，失敗時呼叫端仍可立即重繪原星球。
  function present(render, seconds = 0, reducedMotion = false) {
    if (state !== "transitioning") return false;
    try {
      if (current && !reducedMotion) {
        if (!animation) {
          // 第一幀同時試繪兩顆，載入期間的時間不計入動畫。
          animation = createTransition(direction);
          suspend?.(true);
        } else {
          animation.advance(seconds, current, target);
        }
        const p = animation.progress;
        if (p < 1) {
          render(current, true, p, -direction);
          render(target, false, 1 - p, direction);
          if (target.timing) target.timing.firstFrame ??= Math.round(performance.now() - target.timing.start);
          return true;
        }
      }
      resetOrbit(target);
      target.planet.updateEmission(0, reducedMotion);
      render(target, true);
    } catch (error) {
      fail(error);
      return false;
    }
    const previous = current;
    if (animation) suspend?.(false);
    animation = null;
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
    runQueued();
    return true;
  }

  function dispose() {
    if (state === "disposed") return;
    animation = null;
    queued = null;
    cancelTarget();
    current?.dispose();
    current = null;
    setState("disposed");
  }

  return {
    select, step, present, dispose,
    get current() { return current; },
    get animation() { return animation; },
    get state() { return state; },
  };
}
