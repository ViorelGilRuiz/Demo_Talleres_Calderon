// Imágenes fijas de los modelos 3D. Uso: node tools/render-modelos.mjs carpeta [ancho] [alto] [nombre:progreso[:vista] ...]
import { chromium } from "@playwright/test";
import ts from "typescript";
import sharp from "sharp";
import { readFile, mkdir } from "node:fs/promises";
const [out, w = "1280", h = "800", ...only] = process.argv.slice(2);
const js = async (f) =>
  ts.transpileModule(await readFile(f, "utf8"), {
    compilerOptions: { module: "ESNext", target: "ES2022" },
  }).outputText;
const pasos = await import(
  "data:text/javascript," + encodeURIComponent(await js("app/pasos.ts"))
);
const jobs = only.length
  ? only.map((x) => x.split(":"))
  : Object.entries(pasos.models).map(([k, m]) => [k, m.steps.length]);
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  args: ["--use-angle=default", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage();
page.on("pageerror", (e) => console.log("ERROR", e.message));
await page.route("http://modelos.test/**", async (r) => {
  const path = new URL(r.request().url()).pathname;
  if (path === "/")
    return r.fulfill({
      contentType: "text/html",
      body: '<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/examples/":"/three/examples/"}}</script>',
    });
  const body =
    path === "/modelos.js"
      ? await js("app/modelos.ts")
      : await readFile("node_modules" + path, "utf8");
  return r.fulfill({ contentType: "text/javascript", body });
});
await page.goto("http://modelos.test/");
await page.evaluate(
  async ({ w, h }) => {
    const T = await import("three");
    const { RoomEnvironment } =
      await import("three/examples/jsm/environments/RoomEnvironment.js");
    const { build } = await import("/modelos.js");
    const gl = new T.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    gl.setSize(w, h);
    gl.toneMapping = T.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = T.PCFSoftShadowMap;
    const env = new T.PMREMGenerator(gl).fromScene(
      new RoomEnvironment(),
      0.04,
    ).texture;
    window.shot = (name, p, turn) => {
      const scene = new T.Scene();
      // Las vistas para fotos llevan fondo; las de los modelos, transparente
      scene.background = turn ? new T.Color(0xe6eef5) : null;
      scene.environment = env;
      scene.environmentIntensity = 0.75;
      const m = build(name),
        { from, to } = m.view;
      scene.add(m.group);
      const cam = new T.PerspectiveCamera(
        30 * Math.max(1, Math.pow(1.5 / (w / h), 0.72)),
        w / h,
        0.1,
        300,
      );
      cam.position.set(
        from[0] * (turn ? -1 : 1),
        from[1] * (turn ? 1.5 : 1),
        from[2],
      );
      cam.lookAt(...to);
      const size = cam.position.distanceTo(new T.Vector3(...to)),
        r = size * 0.52;
      const sun = new T.DirectionalLight(0xffffff, 2.3);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.normalBias = 0.03;
      sun.position.set(
        to[0] - size * 0.35,
        to[1] + size * 0.9,
        to[2] + size * 0.45 * Math.sign(from[2]),
      );
      sun.target.position.set(...to);
      Object.assign(sun.shadow.camera, {
        left: -r,
        right: r,
        top: r,
        bottom: -r,
        near: 0.1,
        far: size * 3,
      });
      const floor = new T.Mesh(
        new T.PlaneGeometry(400, 400),
        new T.ShadowMaterial({ color: 0x06264a, opacity: 0.2 }),
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y =
        { union: -3.4, nave: -0.41, marquesina: -0.21, escalera: -0.21 }[
          name
        ] ?? -0.01;
      floor.receiveShadow = true;
      scene.add(sun, sun.target, floor);
      m.update(p, 1.3);
      gl.render(scene, cam);
      m.dispose();
      return gl.domElement.toDataURL("image/png").split(",")[1];
    };
  },
  { w: +w, h: +h },
);
for (const [name, p, turn] of jobs) {
  const png = Buffer.from(
    await page.evaluate(
      ([n, q, t]) => window.shot(n, q, t),
      [name, +p, !!turn],
    ),
    "base64",
  );
  await sharp(png)
    .webp({ quality: 86 })
    .toFile(`${out}/${name}${only.length ? "-" + (turn || p) : ""}.webp`);
}
await browser.close();
