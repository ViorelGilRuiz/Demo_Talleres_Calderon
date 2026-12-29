// Materiales físicos con texturas generadas: ninguna imagen que descargar.
import * as T from "three";

const N = 256;
type Field = Float32Array;
/** Ruido repetible sin costuras. */
function noise(seed: number) {
  let s = seed;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const table = Float32Array.from({ length: 4096 }, rnd);
  const at = (x: number, y: number, px: number, py: number) =>
    table[(((x + px * 8) % px) * 57 + ((y + py * 8) % py) * 131) & 4095];
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const value = (u: number, v: number, px: number, py = px) => {
    const x = u * px,
      y = v * py,
      i = Math.floor(x),
      j = Math.floor(y),
      a = smooth(x - i),
      b = smooth(y - j);
    return T.MathUtils.lerp(
      T.MathUtils.lerp(at(i, j, px, py), at(i + 1, j, px, py), a),
      T.MathUtils.lerp(at(i, j + 1, px, py), at(i + 1, j + 1, px, py), a),
      b,
    );
  };
  return { rnd, value };
}
const field = (f: (u: number, v: number) => number): Field => {
  const out = new Float32Array(N * N);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) out[j * N + i] = f(i / N, j / N);
  return out;
};
function texture(data: Uint8Array<ArrayBuffer>, size: [number, number]) {
  const t = new T.DataTexture(data, N, N);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(1 / size[0], 1 / size[1]); // las coordenadas van en metros
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}
const grey = (f: Field, lo: number, hi: number, size: [number, number]) => {
  const d = new Uint8Array(N * N * 4);
  f.forEach((v, i) => {
    const c = 255 * T.MathUtils.clamp(lo + (hi - lo) * v, 0, 1);
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = c;
    d[i * 4 + 3] = 255;
  });
  return texture(d, size);
};
const normal = (f: Field, k: number, size: [number, number]) => {
  const d = new Uint8Array(N * N * 4),
    at = (i: number, j: number) => f[((j + N) % N) * N + ((i + N) % N)];
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = (at(i - 1, j) - at(i + 1, j)) * k,
        y = (at(i, j - 1) - at(i, j + 1)) * k,
        l = Math.sqrt(x * x + y * y + 1),
        o = (j * N + i) * 4;
      d[o] = (x / l + 1) * 127.5;
      d[o + 1] = (y / l + 1) * 127.5;
      d[o + 2] = (1 / l + 1) * 127.5;
      d[o + 3] = 255;
    }
  return texture(d, size);
};

/**
 * Cada pieza lleva «aGone»: 0 presente, 1 ausente. Las que llegan a la obra se
 * dibujan con una trama que se completa mientras se acercan.
 */
const PATCH = {
  head: "attribute float aGone;\nvarying float vGone;\n",
  dissolve: `
  if (vGone > 0.001) {
    float n = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))));
    if (n < vGone) discard;
  }
`,
};
export function patch<M extends T.Material>(m: M): M {
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      PATCH.head +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvGone = aGone;",
      );
    s.fragmentShader =
      "varying float vGone;\n" +
      s.fragmentShader.replace(
        "void main() {",
        "void main() {" + PATCH.dissolve,
      );
  };
  m.customProgramCacheKey = () => "taller";
  return m;
}

/** `pause` cede el turno entre texturas para no bloquear la página. */
export async function materials(pause: () => Promise<void> = async () => {}) {
  const a = noise(7),
    b = noise(91);
  // Piel de naranja de la pintura
  const peel = field(
    (u, v) => a.value(u, v, 40) * 0.6 + a.value(u, v, 90) * 0.4,
  );
  await pause();
  const smudge = field(
    (u, v) =>
      a.value(u, v, 4) * 0.5 +
      a.value(u, v, 11) * 0.3 +
      b.value(u, v, 31) * 0.2,
  );
  await pause();
  // Cepillado: rayas largas en el sentido del perfil
  const brush = field(
    (u, v) => b.value(u, v, 3, 128) * 0.6 + a.value(u, v, 9, 97) * 0.4,
  );
  await pause();
  // Flor del galvanizado: celdas con distinto brillo
  const seeds = Array.from({ length: 150 }, () => [b.rnd(), b.rnd(), b.rnd()]);
  const spangle = field((u, v) => {
    let best = 9,
      tone = 0;
    for (const [x, y, t] of seeds) {
      let dx = Math.abs(u - x),
        dy = Math.abs(v - y);
      dx = Math.min(dx, 1 - dx);
      dy = Math.min(dy, 1 - dy);
      const d = dx * dx + dy * dy;
      if (d < best) {
        best = d;
        tone = t;
      }
    }
    return tone * 0.7 + a.value(u, v, 20) * 0.3;
  });
  await pause();
  const grain = field(
    (u, v) =>
      a.value(u, v, 6) * 0.35 +
      b.value(u, v, 23) * 0.3 +
      a.value(u, v, 64) * 0.2 +
      b.value(u, v, 128) * 0.15,
  );
  await pause();
  const ripple = field(
    (u, v) =>
      a.value(u, v, 5) * 0.6 +
      b.value(u, v, 11) * 0.3 +
      a.value(u, v, 23) * 0.1,
  );
  await pause();
  const peelN = normal(peel, 0.35, [0.16, 0.16]),
    smudgeR = grey(smudge, 0.78, 1.12, [1.7, 1.7]);
  await pause();
  const brushN = normal(brush, 0.5, [0.5, 0.09]),
    brushR = grey(brush, 0.62, 1, [0.5, 0.09]);
  await pause();
  const spangleC = grey(spangle, 0.84, 1, [0.42, 0.42]),
    spangleR = grey(spangle, 0.72, 1, [0.42, 0.42]);
  await pause();
  const grainC = grey(grain, 0.87, 1.02, [1.15, 1.15]),
    grainN = normal(grain, 1.1, [1.15, 1.15]);
  const scaleC = grey(smudge, 0.66, 1.1, [0.9, 0.9]);
  for (const t of [spangleC, grainC, scaleC]) t.colorSpace = T.SRGBColorSpace;
  await pause();
  const waterN = normal(ripple, 2.4, [2.6, 2.6]);

  const make = (
    color: number,
    metalness: number,
    roughness: number,
    more: T.MeshPhysicalMaterialParameters = {},
  ) =>
    patch(
      new T.MeshStandardMaterial({
        color,
        metalness,
        roughness,
        ...more,
      } as T.MeshStandardMaterialParameters),
    );
  const n = (k: number) => new T.Vector2(k, k);
  const paint = (color: number, roughness = 0.46) =>
    make(color, 0, roughness, {
      normalMap: peelN,
      normalScale: n(0.28),
      roughnessMap: smudgeR,
    });
  const list = {
    /** Estructura: gris claro, como en las obras del cliente */
    grey: paint(0xa5abad, 0.5),
    blue: paint(0x0b5f9e),
    navy: paint(0x0c2f55),
    cream: paint(0xcfc9b4, 0.5),
    white: paint(0xc9ced1, 0.55),
    yellow: paint(0xe0a80c, 0.5),
    galv: make(0xc6cacb, 0.35, 0.5, {
      map: spangleC,
      roughnessMap: spangleR,
    }),
    zinc: make(0xc3c5c3, 0.95, 0.38, { roughnessMap: smudgeR }),
    inox: make(0xcfd2d3, 1, 0.36, {
      roughnessMap: brushR,
      normalMap: brushN,
      normalScale: n(0.22),
    }),
    alu: make(0xd5d8da, 0.95, 0.48, {
      roughnessMap: brushR,
      normalMap: brushN,
      normalScale: n(0.12),
    }),
    /** Acero laminado en caliente, con su cascarilla */
    raw: make(0x7d8489, 0.75, 0.56, { map: scaleC, roughnessMap: smudgeR }),
    /** Acero mecanizado y rectificado */
    bright: make(0xa9adaf, 1, 0.3, {
      roughnessMap: brushR,
      normalMap: brushN,
      normalScale: n(0.16),
    }),
    tool: make(0x3b4045, 0.85, 0.42, { roughnessMap: smudgeR }),
    weld: make(0x8d8a86, 0.9, 0.42),
    sheet: make(0x9ea4a8, 0.9, 0.44, {
      roughnessMap: brushR,
      normalMap: brushN,
      normalScale: n(0.1),
    }),
    concrete: make(0xabaca9, 0, 0.92, {
      map: grainC,
      normalMap: grainN,
      normalScale: n(0.5),
    }),
    grout: make(0x8b8a86, 0, 0.95, { map: grainC }),
    rubber: make(0x1d2023, 0, 0.75, { normalMap: peelN }),
    brass: make(0xc79a4b, 1, 0.34, { roughnessMap: smudgeR }),
    carbide: make(0xc9a03a, 0.9, 0.3),
    clear: make(0xcfe0ea, 0, 0.32, {
      transparent: true,
      opacity: 0.55,
      side: T.DoubleSide,
    }),
    water: make(0x2f5a5e, 0, 0.09, {
      transparent: true,
      opacity: 0.86,
      normalMap: waterN,
      normalScale: n(0.22),
    }),
    glass: make(0x10202c, 0.2, 0.12),
  };
  type Name = keyof typeof list;
  // Vista técnica: tono plano y claro por familia, con las aristas dibujadas
  const plain = Object.fromEntries(
    Object.entries(list).map(([key, m]) => {
      const c = new T.Color(key === "zinc" ? 0x5d6872 : m.color);
      const skin = key === "white" || key === "clear";
      const flat = patch(
        new T.MeshLambertMaterial({
          color: c.lerp(new T.Color(0xffffff), 0.5).multiplyScalar(0.55),
          emissive: c.clone().multiplyScalar(0.75),
          transparent: m.transparent,
          opacity: m.transparent ? 0.35 : 1,
          side: m.side,
          polygonOffset: !skin,
          polygonOffsetFactor: 1,
          polygonOffsetUnits: 1,
        }),
      );
      return [key, flat];
    }),
  ) as Record<Name, T.MeshLambertMaterial>;
  const line = patch(new T.LineBasicMaterial({ color: 0x17324d }));
  const depth = patch(
    new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }),
  );
  return {
    list,
    plain,
    line,
    depth,
    dispose() {
      const all = [
        ...Object.values(list),
        ...Object.values(plain),
        line,
        depth,
      ];
      const maps = new Set<T.Texture>();
      for (const m of all) {
        const s = m as T.MeshStandardMaterial;
        for (const t of [s.map, s.normalMap, s.roughnessMap])
          if (t) maps.add(t);
        m.dispose();
      }
      maps.forEach((t) => t.dispose());
    },
  };
}
export type Lab = Awaited<ReturnType<typeof materials>>;
export type Mat = keyof Lab["list"];
