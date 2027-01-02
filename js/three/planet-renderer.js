import { createPlanetSwitcher } from "./planet-switcher.js";
import { placeOnOrbit } from "./planet-transition.js";
import { SRGBColorSpace, WebGLRenderer } from "../vendor/three/r187/three.module.js";
import { createPlanetScene } from "./planet-scene.js";
import { getPlanetConfig } from "./planet-configs.js";
import { createPlanetControls } from "./planet-controls.js";

export function mountPlanet(stage, fallback, config = getPlanetConfig(), createDebug, onActive) {
  if (config.status === "pending") return;
  if (!config.textureRoot || !config.textures?.baseColor) return;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  const context = canvas.getContext("webgl2", { antialias: true });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.info.autoReset = false;
  renderer.setClearColor(getComputedStyle(stage).getPropertyValue("--lab-space").trim());
  const world = createPlanetScene();
  const debug = createDebug?.();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 48rem), (pointer: coarse)");
  const events = new AbortController();
  const options = { signal: events.signal };
  const observer = new ResizeObserver(refresh);
  let frame;
  let hasSize = false;
  let previousTime;
  let controls;
  let controlEvents;
  let shaderError;
  let drawingAtmosphere = false;

  // 先讓 Three.js 正常退出 render，再處理編譯失敗，避免中斷內部堆疊清理。
  renderer.debug.onShaderError = (gl, program) => {
    if (!shaderError || !drawingAtmosphere) {
      shaderError = { atmosphere: drawingAtmosphere, message: gl.getProgramInfoLog(program) };
    }
  };

  const planets = createPlanetSwitcher({
    requestDraw, debug,
    suspend: (value) => controls.suspend(value),
    activate({ planet, config }) {
      controlEvents?.abort();
      controlEvents = new AbortController();
      controls = createPlanetControls(canvas, planet, motion, requestDraw, controlEvents.signal);
      canvas.setAttribute("aria-label", config.label ?? config.id);
      if (!canvas.isConnected) stage.append(canvas);
      fallback.hidden = true;
      onActive?.(config);
    },
    onFailure(error, hasCurrent) {
      console.warn("星球載入失敗，保留原畫面。", error);
      if (!hasCurrent) dispose();
    },
  });

  function requestDraw() {
    if (hasSize && frame === undefined && !document.hidden && !events.signal.aborted) {
      frame = requestAnimationFrame(draw);
    }
  }

  function stop() {
    cancelAnimationFrame(frame);
    frame = undefined;
    previousTime = undefined;
    debug?.pause();
  }

  function dispose() {
    if (events.signal.aborted) return;
    events.abort();
    observer.disconnect();
    stop();
    controlEvents?.abort();
    planets.dispose();
    debug?.dispose();
    canvas.remove();
    fallback.hidden = false;
    renderer.dispose();
    if (!context.isContextLost()) renderer.forceContextLoss();
  }

  function renderPass(instance, clear = true) {
    const { config, atmosphere } = instance;
    world.select(instance);
    renderer.autoClear = clear;
    renderer.toneMapping = config.toneMapping;
    renderer.toneMappingExposure = config.exposure;
    shaderError = null;
    drawingAtmosphere = false;
    renderer.render(world.scene, world.camera);
    if (context.isContextLost()) throw new Error("WebGL context lost");
    // 第二個 pass 無法單獨清除重畫，交由切換管理器回復原星球。
    if (shaderError?.atmosphere && clear) {
      console.warn("大氣層渲染失敗，保留地表與雲層。", shaderError.message);
      atmosphere.dispose();
      shaderError = null;
      renderer.render(world.scene, world.camera);
    }
    if (shaderError) throw new Error(shaderError.message || "星球著色器編譯失敗");
  }

  function beginAtmosphere() { drawingAtmosphere = true; }
  function endAtmosphere() { drawingAtmosphere = false; }

  function preview(next, clear, k, side) {
    if (side) placeOnOrbit(next, world.camera, mobile.matches || world.camera.aspect < 1, k, side);
    for (const shell of next.atmosphere?.shells ?? []) {
      shell.onBeforeRender = beginAtmosphere;
      shell.onAfterRender = endAtmosphere;
    }
    renderPass(next, clear);
  }

  function draw(time) {
    frame = undefined;
    if (events.signal.aborted || document.hidden) return;
    try {
      const seconds = previousTime === undefined ? 0 : Math.max(0, time - previousTime) / 1000;
      previousTime = Math.max(previousTime ?? time, time);
      renderer.info.reset();
      const wasAnimating = Boolean(planets.animation);
      const rendered = planets.present(preview, seconds, motion.matches);
      if (!wasAnimating && planets.animation) previousTime = performance.now();
      const current = planets.current;
      if (!current) return;
      if (!rendered) {
        if (!motion.matches) controls.update(seconds);
        current.planet.updateEmission(seconds, motion.matches);
        renderPass(current);
      }
      debug?.record(renderer, motion.matches, planets.animation);
      if (!motion.matches) requestDraw();
    } catch (error) {
      dispose();
      console.warn("星球渲染中斷，保留靜態圖片。", error);
    }
  }

  function refresh() {
    if (events.signal.aborted) return;
    stop();
    const { clientWidth: width, clientHeight: height } = stage;
    hasSize = width > 0 && height > 0;
    if (document.hidden || !hasSize) return;
    const ratio = Math.min(window.devicePixelRatio, mobile.matches ? 1.5 : 2);
    renderer.setDrawingBufferSize(width, height, ratio);
    world.resize(width, height);
    requestDraw();
  }

  canvas.addEventListener("webglcontextlost", dispose, options);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) controls?.cancel();
    refresh();
  }, options);
  window.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    planets.step(event.key === "ArrowRight" ? 1 : -1);
  }, options);
  window.addEventListener("blur", () => controls?.cancel(), options);
  window.addEventListener("resize", refresh, options);
  motion.addEventListener("change", refresh, options);
  mobile.addEventListener("change", refresh, options);
  observer.observe(stage);
  refresh();
  planets.select(config);
  return dispose;
}
