import { WebGLRenderer } from "../vendor/three/r187/three.module.js";
import { createPlanetScene } from "./planet-scene.js";

export function mountPlanet(stage, fallback) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "左上方光源照亮的冰藍色測試星球");
  const context = canvas.getContext("webgl2", { antialias: true });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context });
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
    world.dispose();
    renderer.dispose();
    if (!context.isContextLost()) renderer.forceContextLoss();
  }

  function draw(time) {
    if (events.signal.aborted || document.hidden) return;
    try {
      if (previousTime !== undefined && !motion.matches) {
        world.rotate((time - previousTime) / 1000);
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
    stop();
    const { clientWidth: width, clientHeight: height } = stage;
    if (events.signal.aborted || document.hidden || !width || !height) return;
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
  return dispose;
}
