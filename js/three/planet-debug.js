// 只由 Lab 的 debug=1 入口載入。計算成功繪製的幀間隔，不另開計時器或 RAF。
export function createPlanetDebug(stage, config, startedAt) {
  const panel = document.createElement("pre");
  panel.className = "planet-debug";
  panel.setAttribute("aria-label", "星球渲染統計");
  stage.append(panel);

  let remaining = Object.values(config.textures).filter(Boolean).length;
  let textureTime = "載入中";
  let firstFrame;
  let lastFrame;
  let sampleTime = 0;
  let sampleFrames = 0;
  let totalTime = 0;
  let totalFrames = 0;
  let dirty = true;

  function textureSettled(success) {
    remaining--;
    if (!success) textureTime = "載入不完整";
    if (!remaining && textureTime === "載入中") {
      textureTime = Math.round(performance.now() - startedAt) + " ms";
    }
    dirty = true;
  }

  function pause() {
    lastFrame = undefined;
    sampleTime = sampleFrames = 0;
    dirty = true;
  }

  function record(renderer, reducedMotion) {
    const now = performance.now();
    firstFrame ??= Math.round(now - startedAt);
    if (lastFrame !== undefined && !reducedMotion) {
      const elapsed = now - lastFrame;
      sampleTime += elapsed;
      totalTime += elapsed;
      sampleFrames++;
      totalFrames++;
    }
    lastFrame = reducedMotion ? undefined : now;
    if (!dirty && sampleTime < 1000) return;

    const { render, memory, programs } = renderer.info;
    const { width, height } = renderer.domElement;
    const fps = sampleTime ? (1000 * sampleFrames / sampleTime).toFixed(1) : "—";
    const average = totalTime ? (1000 * totalFrames / totalTime).toFixed(1) : "—";
    const interval = sampleFrames ? (sampleTime / sampleFrames).toFixed(2) + " ms" : "—";
    panel.textContent = [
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
      `全部貼圖     ${textureTime}`,
    ].join("\n");
    sampleTime = sampleFrames = 0;
    dirty = false;
  }

  return { textureSettled, record, pause, dispose: () => panel.remove() };
}
