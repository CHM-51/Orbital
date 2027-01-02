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

const variants = new Map([["ice", applyIce]]);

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
  });
  const applyVariant = variants.get(shader);
  material.onBeforeCompile = (program) => {
    configureSurfaceShader(program, settings);
    applyVariant?.(program, settings);
  };
  // Three.js 已區分貼圖組合。額外區分注入的 GLSL，數值差異由各材質的 uniforms 處理。
  material.customProgramCacheKey = () => `planet-surface:${shader}`;
  return material;
}
