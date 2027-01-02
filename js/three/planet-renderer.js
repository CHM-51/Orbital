import { SRGBColorSpace, WebGLRenderer } from "../vendor/three/r187/three.module.js";
import { createPlanetScene } from "./planet-scene.js";
import { getPlanetConfig } from "./planet-configs.js";
import { createPlanetControls } from "./planet-controls.js";

export function mountPlanet(stage, fallback, config = getPlanetConfig(), createDebug) {
  if (config.status === "pending") return;
  if (!config.textureRoot || !config.textures?.baseColor) return;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", config.label ?? config.id);
  const context = canvas.getContext("webgl2", { antialias: true });
  if (!context) return;

  function createRenderer() {
    const renderer = new WebGLRenderer({ canvas, context });
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = config.toneMapping;
    renderer.toneMappingExposure = config.exposure;
    renderer.debug.onShaderError = (gl, program) => {
      throw new Error(gl.getProgramInfoLog(program) || "星球著色器編譯失敗");
    };
    renderer.setClearColor(getComputedStyle(stage).getPropertyValue("--lab-space").trim());
    return renderer;
  }

  let renderer = createRenderer();
  const world = createPlanetScene(config);
  const debug = createDebug?.();
  let drawingAtmosphere = false;
  for (const shell of world.atmosphere?.shells ?? []) {
    shell.onBeforeRender = () => { drawingAtmosphere = true; };
    shell.onAfterRender = () => { drawingAtmosphere = false; };
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 48rem), (pointer: coarse)");
  const events = new AbortController();
  const options = { signal: events.signal };
  const observer = new ResizeObserver(refresh);
  let frame;
  let previousTime;
  const controls = createPlanetControls(canvas, world.planet, motion, requestDraw, events.signal);

  function requestDraw() {
    if (frame === undefined && !document.hidden && !events.signal.aborted) {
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
    debug?.dispose();
    canvas.remove();
    fallback.hidden = false;
    world.atmosphere?.dispose();
    world.planet.dispose();
    renderer.dispose();
    if (!context.isContextLost()) renderer.forceContextLoss();
  }

  function draw(time) {
    frame = undefined;
    if (events.signal.aborted || document.hidden) return;
    try {
      const seconds = previousTime === undefined ? 0 : (time - previousTime) / 1000;
      if (!motion.matches) controls.update(seconds);
      world.planet.updateEmission(seconds, motion.matches);
      previousTime = time;
      try {
        renderer.render(world.scene, world.camera);
      } catch (error) {
        if (!drawingAtmosphere || context.isContextLost()) throw error;
        // 編譯中斷後捨棄未完成的渲染狀態，沿用同一個 Canvas、地表與雲層。
        drawingAtmosphere = false;
        world.atmosphere.dispose();
        // 釋放舊程式的材質綁定，保留材質設定及已載入的貼圖供重新上傳。
        for (const mesh of world.planet.group.children) mesh.material.dispose();
        renderer.resetState();
        renderer.dispose();
        renderer = createRenderer();
        console.warn("大氣層渲染失敗，保留地表與雲層。", error);
        refresh();
        return;
      }
      if (context.isContextLost()) return dispose();
      if (!canvas.isConnected) {
        stage.append(canvas);
        fallback.hidden = true;
      }
      debug?.record(renderer, motion.matches);
      if (!motion.matches) requestDraw();
    } catch (error) {
      dispose();
      console.warn("星球渲染中斷，保留靜態圖片。", error);
    }
  }

  function refresh() {
    if (events.signal.aborted || !world.planet.ready) return;
    stop();
    const { clientWidth: width, clientHeight: height } = stage;
    if (document.hidden || !width || !height) return;
    const ratio = Math.min(window.devicePixelRatio, mobile.matches ? 1.5 : 2);
    renderer.setDrawingBufferSize(width, height, ratio);
    world.resize(width, height);
    requestDraw();
  }

  canvas.addEventListener("webglcontextlost", dispose, options);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) controls.cancel();
    refresh();
  }, options);
  window.addEventListener("blur", controls.cancel, options);
  window.addEventListener("resize", refresh, options);
  motion.addEventListener("change", refresh, options);
  mobile.addEventListener("change", refresh, options);
  observer.observe(stage);
  world.planet.load(refresh, () => {
    if (events.signal.aborted) return;
    dispose();
    console.warn(`${config.id} 底色載入失敗，保留靜態圖片。`);
  }, debug ? (success) => {
    debug.textureSettled(success);
    if (!success && motion.matches && world.planet.ready) requestDraw();
  } : undefined);
  return dispose;
}
