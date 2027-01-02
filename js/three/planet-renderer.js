import { SRGBColorSpace, WebGLRenderer } from "../vendor/three/r187/three.module.js";
import { createPlanetScene, novaSettings } from "./planet-scene.js";

export function mountPlanet(stage, fallback) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "NOVA-07 冰穹星的海洋與冰川");
  const context = canvas.getContext("webgl2", { antialias: true });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = novaSettings.toneMapping;
  renderer.toneMappingExposure = novaSettings.exposure;
  // 中止失敗的繪製，交由 draw 的錯誤處理統一釋放資源並恢復靜態圖。
  renderer.debug.onShaderError = (gl, program) => {
    throw new Error(gl.getProgramInfoLog(program) || "星球著色器編譯失敗");
  };
  renderer.setClearColor(getComputedStyle(stage).getPropertyValue("--lab-space").trim());
  const world = createPlanetScene();
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 48rem), (pointer: coarse)");
  const events = new AbortController();
  const options = { signal: events.signal };
  const observer = new ResizeObserver(refresh);
  let frame;
  let previousTime;

  function stop() {
    cancelAnimationFrame(frame);
    previousTime = undefined;
  }

  function dispose() {
    if (events.signal.aborted) return;
    events.abort();
    observer.disconnect();
    stop();
    canvas.remove();
    fallback.hidden = false;
    world.planet.dispose();
    renderer.dispose();
    if (!context.isContextLost()) renderer.forceContextLoss();
  }

  function draw(time) {
    if (events.signal.aborted || document.hidden) return;
    try {
      if (previousTime !== undefined && !motion.matches) {
        world.planet.rotate((time - previousTime) / 1000);
      }
      previousTime = time;
      renderer.render(world.scene, world.camera);
      if (context.isContextLost()) return dispose();
      if (!canvas.isConnected) {
        stage.append(canvas);
        fallback.hidden = true;
      }
      if (!motion.matches) frame = requestAnimationFrame(draw);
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
    frame = requestAnimationFrame(draw);
  }

  canvas.addEventListener("webglcontextlost", dispose, options);
  document.addEventListener("visibilitychange", refresh, options);
  window.addEventListener("resize", refresh, options);
  motion.addEventListener("change", refresh, options);
  mobile.addEventListener("change", refresh, options);
  observer.observe(stage);
  world.planet.load(refresh, () => {
    if (events.signal.aborted) return;
    dispose();
    console.warn("冰穹星底色載入失敗，保留靜態圖片。");
  });
  return dispose;
}
