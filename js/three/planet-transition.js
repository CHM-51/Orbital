export const orbit = Object.freeze({
  durationMs: 1600,
  desktopTravel: 0.452,
  desktopShrink: 0.665,
  mobileTravel: 0.635,
  mobileShrink: 0.78,
  arc: 0.106,
  fade: 0.24,
  spinBoost: 0.35,
});

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

export function resetOrbit(instance) {
  instance.root.position.set(0, 0, 0);
  instance.root.scale.setScalar(1);
  instance.setOpacity(1);
}

export function placeOnOrbit(instance, camera, mobile, k, side) {
  if (k === 0) return resetOrbit(instance);
  const e = smoothstep(k);
  const z = camera.position.z;
  const diameter = 2 / Math.sqrt(z * z - 1);
  const width = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.aspect;
  const travel = mobile ? orbit.mobileTravel * diameter : orbit.desktopTravel * width;
  const scale = 1 - (mobile ? orbit.mobileShrink : orbit.desktopShrink) * e;
  // 球體輪廓的投影中心與球心投影略有差距。以切線算半徑與中心，避免離軸偏移。
  const radius = scale * z / Math.sqrt(z * z - 1 + scale * scale);
  const factor = side * (z * z - radius * radius) / z;
  instance.root.position.set(
    factor * travel * e,
    factor * orbit.arc * diameter * Math.sin(Math.PI * k),
    0,
  );
  instance.root.scale.setScalar(radius);
  instance.setOpacity(smoothstep(Math.min(1, (1 - k) / orbit.fade)));
}

// smoothstep 的積分，讓不同幀率累積相同的額外自轉角度。
function spinIntegral(p) {
  return p ** 3 * (1 - p / 2);
}

export function createTransition(direction) {
  const duration = orbit.durationMs / 1000;
  let elapsed = 0;
  return {
    direction,
    get progress() { return elapsed / duration; },
    advance(seconds, outgoing, incoming) {
      const before = elapsed;
      elapsed = Math.min(duration, elapsed + seconds);
      if (duration - elapsed < 1e-9) elapsed = duration;
      const dt = elapsed - before;
      const boost = duration * (spinIntegral(elapsed / duration) - spinIntegral(before / duration));
      outgoing.planet.rotate(dt, dt + orbit.spinBoost * boost);
      incoming.planet.rotate(dt, dt + orbit.spinBoost * (dt - boost));
      outgoing.planet.updateEmission(dt, false);
      incoming.planet.updateEmission(dt, false);
    },
  };
}
