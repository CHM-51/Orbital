import { orbit } from "./planet-transition.js";

// 只由 Lab 的 debug=1 入口載入。計算成功繪製的幀間隔，不另開計時器或 RAF。
export function createPlanetDebug(stage, config, startedAt) {
  const panel = document.createElement("pre");
  panel.className = "planet-debug";
  panel.setAttribute("aria-label", "星球渲染統計");
  stage.append(panel);

  let metrics = "";
  let status = "";
  let lastLoad = "—";
  let timing;
  let firstFrame;
  let lastFrame;
  let sampleTime = 0;
  let sampleFrames = 0;
  let totalTime = 0;
  let totalFrames = 0;
  let dirty = true;

  function track(next) {
    const start = startedAt ?? performance.now();
    startedAt = undefined;
    let remaining = Object.values(next.textures).filter(Boolean).length;
    const sample = {
      start,
      textureTime: "載入中",
      textureSettled(success) {
        remaining--;
        if (!success) sample.textureTime = "載入不完整";
        if (!remaining && sample.textureTime === "載入中") {
          sample.textureTime = Math.round(performance.now() - start) + " ms";
        }
        if (sample === timing) dirty = true;
      },
    };
    return sample;
  }

  function setSwitch(state, current, target, count) {
    // 貼圖就緒即結束載入計時，分頁隱藏時等待試繪的時間另計。
    if (state === "transitioning") {
      target.timing.loadTime = Math.round(performance.now() - target.timing.start);
    }
    if (current && timing !== current.timing) {
      timing = current.timing;
      config = current.config;
      firstFrame = timing.firstFrame ?? Math.round(performance.now() - timing.start);
      if (count) lastLoad = timing.loadTime + " ms";
      pause();
      totalTime = totalFrames = 0;
    }
    status = [
      `Current Planet   ${current?.config.id ?? "—"}`,
      `Target Planet    ${target?.config.id ?? "—"}`,
      `Switch State     ${state}`,
      `Active Planet Instances  ${Number(!!current) + Number(!!target)}`,
      `Switch Count     ${count}`,
      `Last Switch Load Time  ${lastLoad}`,
    ].join("\n");
    panel.textContent = status + "\n" + metrics;
    dirty = true;
  }

  function pause() {
    lastFrame = undefined;
    sampleTime = sampleFrames = 0;
    dirty = true;
  }

  function record(renderer, reducedMotion, animation) {
    const now = performance.now();
    if (lastFrame !== undefined && !reducedMotion) {
      const elapsed = now - lastFrame;
      sampleTime += elapsed;
      totalTime += elapsed;
      sampleFrames++;
      totalFrames++;
    }
    lastFrame = reducedMotion ? undefined : now;
    if (!dirty && sampleTime < 1000) {
      if (animation) showProgress(animation);
      return;
    }

    const { render, memory, programs } = renderer.info;
    const { width, height } = renderer.domElement;
    const fps = sampleTime ? (1000 * sampleFrames / sampleTime).toFixed(1) : "—";
    const average = totalTime ? (1000 * totalFrames / totalTime).toFixed(1) : "—";
    const interval = sampleFrames ? (sampleTime / sampleFrames).toFixed(2) + " ms" : "—";
    metrics = [
      `Planet ID    ${config.id}`,
      `FPS          ${reducedMotion ? "按需繪製" : fps}`,
      `Average FPS  ${average}`,
      `Frame Time   ${interval}`,
      `Draw Calls   ${render.calls}`,
      `Triangles    ${render.triangles}`,
      `Geometries   ${memory.geometries}`,
      `Textures     ${memory.textures}`,
      `Programs     ${programs.length}`,
      `Device DPR   ${window.devicePixelRatio}`,
      `Render DPR   ${renderer.getPixelRatio()}`,
      `Resolution   ${width} × ${height}`,
      `首次渲染     ${firstFrame} ms`,
      `全部貼圖     ${timing.textureTime}`,
    ].join("\n");
    showProgress(animation);
    sampleTime = sampleFrames = 0;
    dirty = false;
  }

  function showProgress(animation) {
    const percent = animation ? Math.round(animation.progress * 100) + "%" : "—";
    const direction = animation ? (animation.direction > 0 ? "Right" : "Left") : "—";
    panel.textContent = [
      status, metrics,
      `Transition Progress   ${percent}`,
      `Transition Duration   ${orbit.durationMs} ms`,
      `Transition Direction  ${direction}`,
    ].join("\n");
  }

  return { track, setSwitch, record, pause, dispose: () => panel.remove() };
}
