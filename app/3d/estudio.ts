// Estudio de luz común a los nueve modelos y a las imágenes fijas.
// En movimiento dibuja directo; al parar promedia muchas tomas con la luz y la
// cámara ligeramente movidas: sombras suaves, oclusión y bordes limpios reales.
import * as T from "three";

/** Nave de fotografía: paredes grises, pantallas de luz y huecos oscuros. */
function room() {
  const scene = new T.Scene();
  const panel = (
    color: number,
    k: number,
    w: number,
    h: number,
    pos: [number, number, number],
  ) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        color: new T.Color(color).multiplyScalar(k),
        side: T.DoubleSide,
      }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  const shell = new T.Mesh(
    new T.SphereGeometry(30, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      vertexShader:
        "varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader:
        "varying float h; void main(){ vec3 c = mix(vec3(.34,.345,.35), vec3(.60,.615,.63), smoothstep(-.15,.9,h)); c = mix(vec3(.34,.33,.32), c, smoothstep(-.5,.02,h)); c *= 1. - .35*exp(-pow((h-.06)*7.,2.)); gl_FragColor = vec4(c,1.); }",
    }),
  );
  scene.add(shell);
  panel(0xffffff, 5.5, 15, 9, [-9, 15, 8]);
  panel(0xf3f7ff, 3.2, 4, 15, [17, 7, 6]);
  panel(0xffffff, 4, 13, 3, [2, 9, -17]);
  panel(0xfff6ea, 2, 3, 12, [-18, 5, -5]);
  panel(0x0b0f14, 1, 3.5, 14, [11, 4, 14]);
  panel(0x0b0f14, 1, 3, 14, [-15, 4, 11]);
  return scene;
}
/** Puntos repartidos por igual, sin azar visible. */
const halton = (i: number, b: number) => {
  let f = 1,
    r = 0;
  while (i > 0) {
    f /= b;
    r += f * (i % b);
    i = Math.floor(i / b);
  }
  return r;
};

export function studio(
  canvas: HTMLCanvasElement,
  { soft = false, shadow = 2048, keep = false, samples: SAMPLES = 72 } = {},
) {
  // Tomas de luz principal; el resto reparten la luz del cielo
  const KEY = Math.round(SAMPLES * 0.28);
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: keep,
    powerPreference: "high-performance",
  });
  gl.toneMapping = T.NeutralToneMapping;
  gl.toneMappingExposure = 1;
  gl.shadowMap.enabled = !soft;
  gl.shadowMap.type = T.PCFSoftShadowMap;
  gl.autoClear = false;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(26, 1, 0.1, 300);
  const pmrem = new T.PMREMGenerator(gl);
  let env: T.WebGLRenderTarget | undefined;
  const light = () => {
    const r = room();
    env = pmrem.fromScene(r, 0.015);
    r.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        (o.material as T.Material).dispose();
      }
    });
    scene.environment = env.texture;
  };
  const sun = new T.DirectionalLight(0xffffff, 1);
  sun.castShadow = !soft;
  sun.shadow.mapSize.set(shadow, shadow);
  const sky = new T.HemisphereLight(0xffffff, 0x8c9096, 1),
    rim = new T.DirectionalLight(0xdfeaff, 0.5);
  scene.add(sun, sun.target, sky, rim, rim.target);
  const floorMat = new T.ShadowMaterial({ color: 0x0d1b2a });
  // La sombra se apaga con la distancia, sin cortar en el borde del visor
  floorMat.onBeforeCompile = (x) => {
    x.vertexShader = x.vertexShader.replace(
      "void main() {",
      "varying vec2 vFar;\nvoid main() {\n vFar = position.xy * 14.;",
    );
    x.fragmentShader = x.fragmentShader
      .replace("void main() {", "varying vec2 vFar;\nvoid main() {")
      .replace(
        "#include <tonemapping_fragment>",
        "gl_FragColor.a *= 1. - smoothstep(.8, 1.9, length(vFar));\n#include <tonemapping_fragment>",
      );
  };
  const floor = new T.Mesh(new T.PlaneGeometry(1, 1), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const power = { sun: 2.6, sky: 0.55, env: 0.72, floor: 0.36 };
  const key = new T.Vector3(),
    center = new T.Vector3();
  let radius = 1;

  const live = () => {
    sun.position
      .copy(key)
      .multiplyScalar(radius * 3)
      .add(center);
    sun.intensity = power.sun;
    sky.intensity = power.sky;
    floorMat.opacity = power.floor;
    gl.setRenderTarget(null);
    gl.clear();
    gl.render(scene, camera);
  };

  // Acumulación
  const size = new T.Vector2();
  let shot: T.WebGLRenderTarget | undefined,
    sum: T.WebGLRenderTarget | undefined,
    count = 0;
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)),
    flat = new T.Scene(),
    eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quad.frustumCulled = false;
  flat.add(quad);
  const vertexShader =
    "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";
  const add = new T.ShaderMaterial({
    uniforms: { map: { value: null }, k: { value: 1 / SAMPLES } },
    vertexShader,
    fragmentShader:
      "uniform sampler2D map; uniform float k; varying vec2 vUv; void main(){ gl_FragColor = texture2D(map, vUv) * k; }",
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneFactor,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const show = new T.ShaderMaterial({
    uniforms: { map: { value: null } },
    vertexShader,
    fragmentShader: `uniform sampler2D map; varying vec2 vUv;
void main(){
  vec4 c = texture2D(map, vUv);
  gl_FragColor = vec4(c.a > 0. ? c.rgb / c.a : vec3(0.), c.a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb *= gl_FragColor.a;
}`,
    blending: T.CustomBlending,
    blendSrc: T.ConstantAlphaFactor,
    blendDst: T.OneMinusConstantAlphaFactor,
    depthTest: false,
    depthWrite: false,
  });
  const targets = () => {
    gl.getDrawingBufferSize(size);
    if (shot?.width === size.x && shot.height === size.y) return;
    shot?.dispose();
    sum?.dispose();
    const o = {
      type: T.HalfFloatType,
      minFilter: T.NearestFilter,
      magFilter: T.NearestFilter,
    };
    shot = new T.WebGLRenderTarget(size.x, size.y, o);
    sum = new T.WebGLRenderTarget(size.x, size.y, { ...o, depthBuffer: false });
  };
  /** Añade una toma. Devuelve true cuando la imagen está completa. */
  const sample = () => {
    if (count >= SAMPLES) return true;
    targets();
    const i = count;
    const main =
      i % Math.floor(SAMPLES / KEY) === 0 &&
      i / Math.floor(SAMPLES / KEY) < KEY;
    const a = halton(i + 1, 2),
      b = halton(i + 1, 3),
      spin = b * Math.PI * 2;
    const keys = Math.min(KEY, Math.ceil(SAMPLES / Math.floor(SAMPLES / KEY)));
    if (main) {
      // Pantalla de luz con tamaño: la sombra se difumina con la distancia
      const side = new T.Vector3(0, 1, 0).cross(key).normalize(),
        up = key.clone().cross(side),
        r = Math.sqrt(a) * 0.13;
      sun.position
        .copy(key)
        .addScaledVector(side, Math.cos(spin) * r)
        .addScaledVector(up, Math.sin(spin) * r);
      sun.intensity = (power.sun * SAMPLES) / keys;
      floorMat.opacity = Math.min(1, (power.floor * 0.8 * SAMPLES) / keys);
    } else {
      const y = 0.3 + a * 0.7,
        r = Math.sqrt(1 - y * y);
      sun.position.set(Math.cos(spin) * r, y, Math.sin(spin) * r);
      sun.intensity = (power.sky * 1.5 * SAMPLES) / (SAMPLES - keys);
      floorMat.opacity = Math.min(1, (0.2 * SAMPLES) / (SAMPLES - keys));
    }
    sun.position.multiplyScalar(radius * 3).add(center);
    sky.intensity = power.sky * 0.1;
    const jx = halton(i + 1, 5) - 0.5,
      jy = halton(i + 1, 7) - 0.5;
    camera.setViewOffset(size.x, size.y, jx, jy, size.x, size.y);
    gl.setRenderTarget(shot!);
    gl.clear();
    gl.render(scene, camera);
    camera.clearViewOffset();
    quad.material = add;
    add.uniforms.map.value = shot!.texture;
    gl.setRenderTarget(sum!);
    if (!i) gl.clear();
    const s = gl.shadowMap.enabled;
    gl.shadowMap.enabled = false;
    gl.render(flat, eye);
    gl.shadowMap.enabled = s;
    gl.setRenderTarget(null);
    return ++count >= SAMPLES;
  };
  const reveal = (t: number) => {
    quad.material = show;
    show.uniforms.map.value = sum!.texture;
    show.blendAlpha = t;
    gl.setRenderTarget(null);
    gl.render(flat, eye);
  };
  return {
    gl,
    scene,
    camera,
    light,
    live,
    sample,
    reveal,
    reset: () => {
      count = 0;
    },
    /** En la vista técnica no hay suelo ni sombras. */
    plain(on: boolean) {
      floor.visible = !on;
    },
    /** Coloca luces y suelo alrededor del modelo. */
    frame(dir: number[], points: T.Vector3[], ground: number) {
      const ball = new T.Sphere().setFromPoints(points);
      center.copy(ball.center);
      const r = (radius = ball.radius * 1.02);
      // La luz entra por la izquierda de la cámara inicial y algo por detrás
      const front = new T.Vector3(dir[0], 0, dir[2]).normalize(),
        left = new T.Vector3(-front.z, 0, front.x);
      key
        .copy(front)
        .multiplyScalar(0.42)
        .addScaledVector(left, 0.62)
        .setY(1.02)
        .normalize();
      sun.target.position.copy(center);
      rim.position
        .copy(center)
        .addScaledVector(front, -r * 2)
        .addScaledVector(left, -r * 1.4);
      rim.position.y += r * 1.2;
      rim.target.position.copy(center);
      scene.environmentIntensity = power.env;
      scene.environmentRotation.set(0, Math.atan2(front.x, front.z), 0);
      const c = sun.shadow.camera;
      Object.assign(c, {
        left: -r,
        right: r,
        top: r,
        bottom: -r,
        near: r * 0.4,
        far: r * 6,
      });
      c.updateProjectionMatrix();
      sun.shadow.normalBias = (r * 2) / shadow;
      sun.shadow.bias = -0.0004;
      sun.shadow.radius = 3;
      floor.position.set(center.x, ground, center.z);
      floor.scale.setScalar(r * 14);
    },
    dispose() {
      shot?.dispose();
      sum?.dispose();
      add.dispose();
      show.dispose();
      quad.geometry.dispose();
      env?.dispose();
      pmrem.dispose();
      floor.geometry.dispose();
      floorMat.dispose();
      sun.shadow.dispose();
      gl.dispose();
    },
  };
}
export type Studio = ReturnType<typeof studio>;
