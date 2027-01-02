import {
  AdditiveBlending, BackSide, Color, FrontSide, Mesh, ShaderMaterial, SphereGeometry,
} from "../vendor/three/r187/three.module.js";

const vertexShader = `
  varying vec3 vPosition;
  varying vec3 vCenter;
  varying vec3 vNormalOut;
  varying vec3 vSunDirection;
  uniform vec3 sunPosition;
  uniform vec3 sunTarget;

  void main() {
    vec4 point = modelViewMatrix * vec4(position, 1.0);
    // 以地表半徑為單位，讓外暈衰減隨 Root 等比縮放。
    float scale = max(length(modelViewMatrix[0].xyz), 0.0001);
    vPosition = point.xyz / scale;
    vCenter = modelViewMatrix[3].xyz / scale;
    vNormalOut = normalMatrix * normal;
    vSunDirection = normalize(mat3(viewMatrix) * (sunPosition - sunTarget));
    gl_Position = projectionMatrix * point;
  }
`;

const fragmentShader = `
  varying vec3 vPosition;
  varying vec3 vCenter;
  varying vec3 vNormalOut;
  varying vec3 vSunDirection;
  uniform vec3 primaryColor;
  uniform vec3 secondaryColor;
  uniform vec3 accentColor;
  uniform float accentStrength;
  uniform vec3 nightColor;
  uniform float nightIntensity;
  uniform float radius;
  uniform float intensity;
  uniform float fresnelPower;

  void main() {
    vec3 viewDir = normalize(-vPosition);
    // 視線上最接近球心的點，相對球心的向量。地表半徑為 1。
    vec3 radial = dot(vCenter, viewDir) * viewDir - vCenter;
    float distanceToRay = length(radial);
    vec3 tint;
    float opacity;

    #ifdef OUTER_SHELL
      // 背面片元使用切點的向外方向，避免把遠側殼面的法線當成受光方向。
      vec3 outward = radial / max(distanceToRay, 0.0001);
      float altitude = clamp((distanceToRay - 1.0) / (radius - 1.0), 0.0, 1.0);
      float fade = 1.0 - smoothstep(0.0, 1.0, altitude);
      opacity = fade * fade;
      tint = mix(primaryColor, secondaryColor, smoothstep(0.0, 0.75, altitude));
    #else
      vec3 outward = normalize(vNormalOut);
      float facing = clamp(dot(outward, viewDir), 0.0, 1.0);
      float fresnel = pow(1.0 - facing, fresnelPower);
      opacity = fresnel * (1.0 - smoothstep(1.0, radius, distanceToRay));
      tint = mix(secondaryColor, primaryColor, smoothstep(0.0, 0.55, fresnel));
    #endif

    float sunlight = dot(outward, vSunDirection);
    float day = smoothstep(-0.85, 0.85, sunlight);
    float brightness = mix(nightIntensity, 1.0, day);
    tint = mix(nightColor, tint, smoothstep(0.0, 0.55, day));
    #ifdef OUTER_SHELL
      tint = mix(tint, accentColor, accentStrength * smoothstep(0.76, 0.96, sunlight));
    #endif
    gl_FragColor = vec4(tint, opacity * intensity * brightness);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createAtmosphere(settings, sun) {
  function createShell(layer, outer) {
    const material = new ShaderMaterial({
      name: outer ? "OuterAtmosphere" : "InnerAtmosphere",
      defines: outer ? { OUTER_SHELL: 1 } : {},
      vertexShader,
      fragmentShader,
      uniforms: {
        // 主光與 target 都位於場景根層，直接共用向量，避免自轉改變受光方向。
        sunPosition: { value: sun.position },
        sunTarget: { value: sun.target.position },
        nightColor: { value: new Color(settings.nightColor) },
        nightIntensity: { value: settings.nightIntensity },
        primaryColor: { value: new Color(layer.color) },
        secondaryColor: { value: new Color(layer.secondary) },
        accentColor: { value: new Color(settings.outer.accent) },
        accentStrength: { value: settings.outer.accentStrength },
        fresnelPower: { value: settings.inner.power },
        radius: { value: layer.radius },
        intensity: { value: layer.intensity },
      },
      side: outer ? BackSide : FrontSide,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: AdditiveBlending,
    });
    const shell = new Mesh(new SphereGeometry(layer.radius, 128, 96), material);
    // 外暈先畫，雲層居中，最後疊加內層散射。
    shell.renderOrder = outer ? 1 : 3;
    return shell;
  }

  const shells = [createShell(settings.outer, true), createShell(settings.inner, false)];
  return {
    shells,
    dispose() {
      for (const shell of shells) {
        shell.removeFromParent();
        shell.geometry.dispose();
        shell.material.dispose();
      }
      shells.length = 0;
    },
  };
}
