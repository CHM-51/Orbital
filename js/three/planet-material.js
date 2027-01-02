import { MeshStandardMaterial, Vector2 } from "../vendor/three/r187/three.module.js";

function applyIce(shader, settings) {
  shader.uniforms.iceBrightness = { value: settings.iceBrightness };
  shader.uniforms.iceThreshold = { value: settings.iceThreshold };
  shader.uniforms.iceRedBlueRatio = { value: settings.iceRedBlueRatio };
  shader.fragmentShader = `
    uniform float iceBrightness;
    uniform vec2 iceThreshold;
    uniform vec2 iceRedBlueRatio;
  ` + shader.fragmentShader.replace("#include <color_fragment>", `
    #include <color_fragment>
    // 在光照前取線性底色，排除暗部裂隙與高飽和的藍色海水。
    float iceLuma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    float redBlue = diffuseColor.r / max(diffuseColor.b, 0.0001);
    float iceMask = smoothstep(iceThreshold.x, iceThreshold.y, iceLuma)
                  * smoothstep(iceRedBlueRatio.x, iceRedBlueRatio.y, redBlue);
    diffuseColor.rgb *= 1.0 + iceBrightness * iceMask;
  `);
}

function applyVolcanic(shader, settings, pulse) {
  shader.uniforms.lavaTime = pulse.time;
  shader.uniforms.lavaAmplitude = pulse.amplitude;
  shader.uniforms.lavaFrequency = { value: 2 * Math.PI / settings.pulseSeconds };
  // 以球體局部座標分區，讓經度接縫兩側及極點保持同相位，不移動貼圖。
  shader.vertexShader = `
    varying vec3 vLavaPosition;
  ` + shader.vertexShader.replace("#include <begin_vertex>", `
    #include <begin_vertex>
    vLavaPosition = position;
  `);
  shader.fragmentShader = `
    varying vec3 vLavaPosition;
    uniform float lavaTime;
    uniform float lavaFrequency;
    uniform float lavaAmplitude;
  ` + shader.fragmentShader.replace("#include <emissivemap_fragment>", `
    #include <emissivemap_fragment>
    #ifdef USE_EMISSIVEMAP
      vec3 p = normalize(vLavaPosition);
      float phase = dot(p, vec3(4.0, 5.0, 3.0)) + sin(6.0 * p.x - 4.0 * p.z);
      totalEmissiveRadiance *= 1.0 + lavaAmplitude * sin(lavaTime * lavaFrequency + phase);
    #endif
  `);
}

const variants = new Map([["ice", applyIce], ["volcanic", applyVolcanic]]);

function configureSurfaceShader(shader, settings) {
  shader.uniforms.minRoughness = { value: settings.minRoughness };
  // 保留 Three.js 的綠色通道乘法，再限制海面反光，冰川仍使用較高的貼圖值。
  shader.fragmentShader = `
    uniform float minRoughness;
  ` + shader.fragmentShader.replace(
    "#include <roughnessmap_fragment>", `
    #include <roughnessmap_fragment>
    roughnessFactor = max(roughnessFactor, minRoughness);
  `);

  // 經線在極點匯聚。最靠近極點的區域逐漸混入同一極區的低解析度平均色。
  shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", `
    #include <map_fragment>
    float latitudeEdge = min(vMapUv.y, 1.0 - vMapUv.y);
    float detail = smoothstep(0.0, 0.065, latitudeEdge);
    if (detail < 1.0) {
      vec2 pole = vec2(0.5, step(0.5, vMapUv.y));
      diffuseColor.rgb = mix(textureLod(map, pole, 6.0).rgb, diffuseColor.rgb, detail);
    }
  `).replace("#include <normal_fragment_maps>", `
    vec3 sphereNormal = normal;
    #include <normal_fragment_maps>
    normal = normalize(mix(sphereNormal, normal, detail));
  `);
}

export function createSurfaceMaterial({ surface: settings, shader = "standard" }) {
  const material = new MeshStandardMaterial({
    color: 0xffffff,
    normalScale: new Vector2().setScalar(settings.normalScale),
    roughness: settings.roughness,
    metalness: settings.metalness,
    emissiveIntensity: settings.emissiveIntensity ?? 1,
  });
  const applyVariant = variants.get(shader);
  if (shader === "volcanic") {
    material.userData.pulse = { time: { value: 0 }, amplitude: { value: settings.pulseAmplitude } };
  }
  material.onBeforeCompile = (program) => {
    configureSurfaceShader(program, settings);
    applyVariant?.(program, settings, material.userData.pulse);
  };
  // Three.js 已區分貼圖組合。額外區分注入的 GLSL，數值差異由各材質的 uniforms 處理。
  material.customProgramCacheKey = () => `planet-surface:${shader}`;
  return material;
}
