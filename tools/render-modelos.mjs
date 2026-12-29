// Imágenes fijas de los modelos 3D, con el mismo estudio de luz que la web.
// Uso: node tools/render-modelos.mjs carpeta [ancho] [alto] [nombre:progreso[:modo[:x,y,z,x,y,z]] ...]
// modo: real · tecnico · explosion · foto (con fondo). Los seis números son cámara y punto de mira.
import { chromium } from "@playwright/test";
import ts from "typescript";
import sharp from "sharp";
import { readFile, mkdir } from "node:fs/promises";
const [out, w = "1280", h = "800", ...only] = process.argv.slice(2);
const js = async (f) =>
  ts.transpileModule(await readFile(f, "utf8"), {
    compilerOptions: { module: "ESNext", target: "ES2022" },
  }).outputText;
const { models } = await import(
  "data:text/javascript," + encodeURIComponent(await js("app/pasos.ts"))
);
const jobs = (only.length ? only : Object.keys(models)).map((x) => {
  const [name, p, mode = "real", cam] = x.split(":");
  return {
    name,
    p: p ? +p : models[name].steps.length,
    mode,
    cam: cam?.split(",").map(Number),
    key: x,
  };
});
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  args: ["--use-angle=default", "--enable-gpu", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage();
page.on("pageerror", (e) => console.log("ERROR", e.message));
page.on(
  "console",
  (m) =>
    ["error", "warning"].includes(m.type()) &&
    console.log(m.text().slice(0, 600)),
);
await page.route("http://modelos.test/**", async (r) => {
  const path = new URL(r.request().url()).pathname;
  if (path === "/")
    return r.fulfill({
      contentType: "text/html",
      body: '<script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/examples/":"/three/examples/"}}</script>',
    });
  const body = path.startsWith("/3d/")
    ? await js("app" + path + ".ts")
    : await readFile("node_modules" + path, "utf8");
  return r.fulfill({ contentType: "text/javascript", body });
});
await page.goto("http://modelos.test/");
await page.evaluate(
  async ({ w, h }) => {
    const T = await import("three");
    const { studio } = await import("/3d/estudio");
    const { materials } = await import("/3d/materiales");
    const { build } = await import("/3d/index");
    const { fit, facing, lens } = await import("/3d/encuadre");
    const canvas = document.createElement("canvas");
    const s = studio(canvas, { shadow: 4096, keep: true });
    s.gl.setSize(w, h, false);
    s.light();
    const lab = await materials();
    window.shot = ({ name, p, mode, cam }) => {
      const m = build(name, lab);
      m.mode(mode === "tecnico");
      s.plain(mode === "tecnico");
      s.scene.add(m.group);
      const boom = mode === "explosion" ? 1 : 0;
      const shot =
        cam?.length === 6
          ? { from: cam.slice(0, 3), to: cam.slice(3) }
          : fit(m.outline(boom), cam?.length === 3 ? cam : facing(m), w / h);
      const from = new T.Vector3(...shot.from),
        to = new T.Vector3(...shot.to);
      const c = s.camera,
        reach = from.distanceTo(to);
      c.aspect = w / h;
      c.fov = lens(c.aspect);
      c.near = reach * 0.03;
      c.far = reach * 12;
      c.updateProjectionMatrix();
      c.position.copy(from);
      c.lookAt(to);
      s.frame(facing(m), m.outline(boom), m.ground);
      m.update(p, boom, 1.3);
      s.reset();
      s.live();
      const info = {
        llamadas: s.gl.info.render.calls,
        triangulos: s.gl.info.render.triangles,
      };
      while (!s.sample());
      s.gl.clear();
      s.reveal(1);
      const data = canvas.toDataURL("image/png").split(",")[1];
      m.dispose();
      s.scene.remove(m.group);
      return { data, info };
    };
  },
  { w: +w, h: +h },
);
for (const job of jobs) {
  const { data, info } = await page.evaluate((j) => window.shot(j), job);
  if (only.length) console.log(job.key, JSON.stringify(info));
  const picture = sharp(Buffer.from(data, "base64"));
  if (job.mode === "foto") picture.flatten({ background: "#dfe6ec" });
  await picture
    .webp({ quality: 76, alphaQuality: 70 })
    .toFile(
      `${out}/${only.length ? job.key.replace(/[:,]/g, "_").slice(0, 60) : job.name}.webp`,
    );
}
await browser.close();
