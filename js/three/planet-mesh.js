import {
  ClampToEdgeWrapping, Group, Mesh, MeshStandardMaterial, NoColorSpace,
  RepeatWrapping, SphereGeometry, SRGBColorSpace, TextureLoader, Vector2,
} from "../vendor/three/r187/three.module.js";

const textureRoot = new URL("../../assets/textures/nova-07/", import.meta.url);
const turn = 2 * Math.PI;

function configureSurfaceShader(shader, settings) {
  shader.uniforms.minRoughness = { value: settings.minRoughness };
  shader.uniforms.iceBrightness = { value: settings.iceBrightness };
  shader.uniforms.iceThreshold = { value: settings.iceThreshold };
  shader.uniforms.iceRedBlueRatio = { value: settings.iceRedBlueRatio };
  // 保留 Three.js 的綠色通道乘法，再限制海面反光，冰川仍使用較高的貼圖值。
  shader.fragmentShader = `
    uniform float minRoughness;
    uniform float iceBrightness;
    uniform vec2 iceThreshold;
    uniform vec2 iceRedBlueRatio;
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
    // 在光照前取線性底色，排除暗部裂隙與高飽和的藍色海水。
    float iceLuma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
    float redBlue = diffuseColor.r / max(diffuseColor.b, 0.0001);
    float iceMask = smoothstep(iceThreshold.x, iceThreshold.y, iceLuma)
                  * smoothstep(iceRedBlueRatio.x, iceRedBlueRatio.y, redBlue);
    diffuseColor.rgb *= 1.0 + iceBrightness * iceMask;
  `).replace("#include <normal_fragment_maps>", `
    vec3 sphereNormal = normal;
    #include <normal_fragment_maps>
    normal = normalize(mix(sphereNormal, normal, detail));
  `);
}

export function createPlanet({ surface: settings, cloudOpacity, initialY }) {
  const group = new Group();
  const surface = new Mesh(new SphereGeometry(1, 64, 64), new MeshStandardMaterial({
    color: 0xffffff,
    normalScale: new Vector2().setScalar(settings.normalScale),
    roughness: settings.roughness,
    metalness: settings.metalness,
  }));
  surface.material.onBeforeCompile = (shader) => configureSurfaceShader(shader, settings);
  surface.rotation.y = initialY;
  const clouds = new Mesh(new SphereGeometry(1.008, 64, 64), new MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: cloudOpacity,
    depthWrite: false,
  }));
  clouds.renderOrder = 2;
  const loader = new TextureLoader();
  const textures = new Set();
  let disposed = false;

  async function loadMap(mesh, slot, file) {
    const texture = await loader.loadAsync(new URL(file, textureRoot).href);
    // TextureLoader 無法取消已送出的圖片請求，離頁後到達的貼圖直接釋放。
    if (disposed) {
      texture.dispose();
      return;
    }
    textures.add(texture);
    texture.colorSpace = slot === "map" ? SRGBColorSpace : NoColorSpace;
    texture.wrapS = RepeatWrapping;
    texture.wrapT = ClampToEdgeWrapping;
    mesh.material[slot] = texture;
    mesh.material.needsUpdate = true;
    if (slot === "map" || slot === "alphaMap") group.add(mesh);
  }

  return {
    group,
    load(refresh, onBaseError) {
      loadMap(surface, "map", "base-color.png").then(refresh, onBaseError);
      for (const [mesh, slot, file] of [
        [surface, "normalMap", "normal.png"],
        [surface, "roughnessMap", "roughness.png"],
        [clouds, "alphaMap", "cloud-alpha.png"],
      ]) {
        loadMap(mesh, slot, file).then(refresh, () => {
          if (!disposed) console.warn(`無法載入 ${file}，略過此貼圖。`);
        });
      }
    },
    get ready() {
      return Boolean(surface.material.map);
    },
    rotate(seconds, autoSeconds = seconds) {
      const spin = turn * autoSeconds / 120;
      // 只暫停地表與雲層共用的自轉，保留兩者原本的相對角速度。
      const drift = turn * seconds * (1 / 108 - 1 / 120);
      surface.rotation.y = (surface.rotation.y + spin) % turn;
      clouds.rotation.y = (clouds.rotation.y + spin + drift) % turn;
    },
    dispose() {
      disposed = true;
      group.removeFromParent();
      for (const texture of textures) texture.dispose();
      textures.clear();
      for (const mesh of [surface, clouds]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    },
  };
}
