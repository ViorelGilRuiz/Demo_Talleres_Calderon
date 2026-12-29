// Monta los vídeos de la web a partir del vídeo del cliente.
// Uso: FFMPEG=ruta node tools/montaje.mjs "Talleres Calderon.mp4" [portada torno ...]
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
const ff = process.env.FFMPEG || "ffmpeg",
  src = process.argv[2],
  out = "public/videos";
mkdirSync(out, { recursive: true });
const run = (args) =>
  new Promise((ok, no) => {
    const p = spawn(ff, ["-v", "error", "-y", ...args], { stdio: "inherit" });
    p.on("close", (c) => (c ? no(new Error("ffmpeg " + c)) : ok()));
  });
const grade =
  "eq=contrast=1.07:brightness=-0.025:saturation=1.1:gamma=0.97,unsharp=5:5:0.45:3:3:0,vignette=PI/7";
// [inicio, duración] en segundos del original
const portada = [
  [611.36, 2.7],
  [133.2, 4.5],
  [114, 2.2],
  [116.7, 2.4],
  [276.7, 2.6],
  [487, 2.3],
  [391.4, 2.3],
  [28, 1.4],
  [205.2, 1.6],
  [240.2, 2.4],
  [174.1, 1.7],
  [176.2, 3],
  [213.8, 1.54],
];
const clips = {
  torno: [
    [487, 4],
    [514.2, 5],
  ],
  fresa: [
    [391, 5],
    [434.2, 5],
  ],
  soldadura: [
    [28, 1.4],
    [219, 2.2],
    [205.2, 4.2],
  ],
  montaje: [
    [174, 2],
    [176.2, 3.1],
    [213.7, 2.6],
  ],
  plegado: [
    [226, 5],
    [271.6, 4.4],
  ],
};
function cut(list, size, extra = "") {
  const inputs = list
    .flatMap(([s, d]) => ["-ss", s, "-t", d, "-i", src])
    .map(String);
  const total = list.reduce((a, [, d]) => a + d, 0);
  const graph =
    list
      .map((_, i) => `[${i}:v]fps=25,setpts=PTS-STARTPTS,setsar=1[v${i}]`)
      .join(";") +
    ";" +
    list.map((_, i) => `[v${i}]`).join("") +
    `concat=n=${list.length}:v=1,${grade},scale=${size}:-2${extra.replace("END", (total - 0.45).toFixed(2))},format=yuv420p[v]`;
  return [...inputs, "GRAPH", graph];
}
async function make(list, size, crf, file, fades, audio) {
  const a = cut(
    list,
    size,
    fades ? ",fade=in:d=0.35,fade=out:st=END:d=0.45" : "",
  );
  const graph = a.pop();
  a.pop();
  if (audio) a.push("-i", audio);
  await run([
    ...a,
    "-filter_complex",
    graph,
    "-map",
    "[v]",
    ...(audio
      ? ["-map", list.length + ":a", "-c:a", "aac", "-b:a", "112k"]
      : ["-an"]),
    "-c:v",
    "libx264",
    "-preset",
    "slow",
    "-crf",
    String(crf),
    "-threads",
    "3",
    "-movflags",
    "+faststart",
    "-map_metadata",
    "-1",
    `${out}/${file}.mp4`,
  ]);
}
const music = "tools/musica.m4a",
  only = process.argv.slice(3),
  want = (k) => !only.length || only.includes(k);
if (want("portada"))
  await Promise.all([
    make(portada, 1280, 27, "portada", true, music),
    make(portada, 720, 28, "portada-movil", true, music),
  ]);
await Promise.all(
  Object.entries(clips)
    .filter(([k]) => want(k))
    .map(([k, l]) => make(l, 1120, 25, k, false)),
);
