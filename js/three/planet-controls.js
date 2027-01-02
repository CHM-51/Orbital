const pitchLimit = 35 * Math.PI / 180;
const maxSpeed = 4;
const damping = 5;
const resumeDelay = 3;
const resumeDuration = 1.5;

// smoothstep 的積分。兩幀之間的差值是原速自轉應前進的秒數。
function rotationTime(elapsed) {
  const t = Math.max(0, elapsed - resumeDelay);
  if (t >= resumeDuration) return t - resumeDuration / 2;
  const x = t / resumeDuration;
  return resumeDuration * x ** 3 * (1 - x / 2);
}

export function createPlanetControls(canvas, planet, motion, requestDraw, signal) {
  const { rotation } = planet.group;
  const options = { signal };
  let drag = null;
  let suspended = false;
  let yawSpeed = 0;
  let pitchSpeed = 0;
  let idle = resumeDelay + resumeDuration;

  function turn(yaw, pitch) {
    rotation.y += yaw;
    const next = rotation.x + pitch;
    rotation.x = Math.max(-pitchLimit, Math.min(pitchLimit, next));
    if (next !== rotation.x) pitchSpeed = 0;
  }

  function finish() {
    if (!drag) return;
    const { id } = drag;
    drag = null;
    idle = 0;
    canvas.classList.remove("is-dragging");
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
  }

  function cancel() {
    yawSpeed = pitchSpeed = 0;
    finish();
  }

  function start(event) {
    if (suspended) return;
    if (drag || !event.isPrimary) {
      cancel();
      return;
    }
    if (event.button !== 0) return;
    cancel();
    canvas.setPointerCapture(event.pointerId);
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
      touchPending: event.pointerType === "touch",
      scale: Math.PI / Math.min(canvas.clientWidth, canvas.clientHeight),
    };
    canvas.classList.add("is-dragging");
  }

  function move(event) {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!dx && !dy) return;
    if (drag.touchPending) {
      if (Math.hypot(dx, dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) return cancel();
      drag.touchPending = false;
    }

    const seconds = Math.max(1, event.timeStamp - drag.time) / 1000;
    const yaw = dx * drag.scale;
    const pitch = dy * drag.scale;
    const rate = Math.min(1 / seconds, maxSpeed / Math.hypot(yaw, pitch));
    yawSpeed = yaw * rate;
    pitchSpeed = pitch * rate;
    turn(yaw, pitch);
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.time = event.timeStamp;
    if (motion.matches) requestDraw();
  }

  function end(event) {
    if (event.pointerId !== drag?.id) return;
    if (event.type !== "pointerup" || motion.matches || event.timeStamp - drag.time > 80) {
      cancel();
    } else {
      finish();
    }
  }

  function update(seconds) {
    if (motion.matches) return;
    if (drag) {
      planet.rotate(seconds, 0);
      return;
    }

    if (yawSpeed || pitchSpeed) {
      const decay = Math.exp(-damping * seconds);
      const travel = (1 - decay) / damping;
      turn(yawSpeed * travel, pitchSpeed * travel);
      yawSpeed *= decay;
      pitchSpeed *= decay;
      if (Math.hypot(yawSpeed, pitchSpeed) < 0.01) yawSpeed = pitchSpeed = 0;
    }
    const autoSeconds = idle >= resumeDelay + resumeDuration
      ? seconds
      : rotationTime(idle + seconds) - rotationTime(idle);
    idle += seconds;
    planet.rotate(seconds, autoSeconds);
  }

  canvas.addEventListener("pointerdown", start, options);
  canvas.addEventListener("pointermove", move, options);
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(type, end, options);
  }
  motion.addEventListener("change", cancel, options);
  signal.addEventListener("abort", cancel, { once: true });
  function suspend(value) {
    suspended = value;
    if (suspended) cancel();
  }

  return { update, cancel, suspend };
}
