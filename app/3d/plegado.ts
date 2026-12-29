import * as T from "three";
import * as F from "./perfiles";
import { ease, kit, lerp, spread, type Move, type V } from "./kit";
import type { Lab } from "./materiales";

export function plegado(lab: Lab) {
  const k = kit(lab);
  const L = 1.5, // largo útil
    yt = 0.92, // cara superior de la matriz
    V0 = 0.064, // abertura de la V
    t = 0.006,
    R = 0.012,
    half = 0.2,
    len = 1.05;
  const fix = (boom: V): Move => ({ at: -1, boom });
  // Bastidores laterales con escote
  for (const s of [-1, 1]) {
    const m = fix([0, 0, s * 0.5]);
    k.put(
      k.shape("bastidor", () =>
        F.cut(
          [
            [-0.62, 0, 0.02],
            [0.2, 0, 0.02],
            [0.2, 0.66, 0.03],
            [0.1, 0.76, 0.03],
            [-0.2, 0.8, 0.09],
            [-0.2, 1.14, 0.09],
            [0.12, 1.2, 0.03],
            [0.24, 1.3, 0.04],
            [0.24, 1.98, 0.05],
            [-0.62, 1.98, 0.1],
          ],
          0.05,
          [[-0.44, 1.76, 0.07]],
        ),
      ),
      "blue",
      [0, 0, s * (L / 2 + 0.085)],
      m,
    );
    k.block(
      "navy",
      [-0.2, 0.012, s * (L / 2 + 0.085)],
      [0.94, 0.024, 0.16],
      m,
      undefined,
      0.004,
    );
    // Cilindros hidráulicos
    const c = fix([0, 0.55, 0]);
    k.put(
      k.shape("cilindro", () =>
        F.lathe(
          [
            [0, 0],
            [0.088, 0],
            [0.088, 0.03],
            [0.075, 0.035],
            [0.075, 0.3],
            [0.088, 0.305],
            [0.088, 0.34],
            [0, 0.34],
          ],
          40,
        ),
      ),
      "tool",
      [0.03, 1.66, s * (L / 2 - 0.12)],
      c,
      [-Math.PI / 2, 0, 0],
    );
  }
  // Mesa inferior y faldón
  k.block(
    "cream",
    [0, 0.43, 0],
    [0.11, 0.76, L + 0.11],
    fix([0, -0.02, 0]),
    undefined,
    0.006,
  );
  k.block(
    "blue",
    [0.075, 0.33, 0],
    [0.04, 0.5, L + 0.1],
    fix([0.3, 0, 0]),
    undefined,
    0.006,
  );
  k.block(
    "navy",
    [0.02, 0.04, 0],
    [0.24, 0.08, L + 0.1],
    fix([0, -0.02, 0]),
    undefined,
    0.008,
  );
  // Portamatriz y matriz en V por segmentos
  k.put(
    k.shape("porta", () =>
      F.extrude(
        F.cutShape([
          [-0.075, 0],
          [0.075, 0],
          [0.075, 0.03],
          [0.055, 0.045],
          [-0.055, 0.045],
          [-0.075, 0.03],
        ]),
        L,
        0.002,
      ),
    ),
    "tool",
    [0, 0.81, 0],
    fix([0, 0.06, 0]),
  );
  spread(-L / 2 + 0.25, L / 2 - 0.25, 3).forEach((z) => {
    k.put(
      k.shape("matriz", () => {
        const v = V0 / 2;
        return F.extrude(
          F.cutShape([
            [-0.055, 0],
            [0.055, 0],
            [0.055, 0.065, 0.004],
            [v + 0.002, 0.065, 0.004],
            [0.003, 0.065 - v * 1.08, 0.002],
            [-0.003, 0.065 - v * 1.08, 0.002],
            [-v - 0.002, 0.065, 0.004],
            [-0.055, 0.065, 0.004],
          ]),
          0.498,
          0.001,
          5,
        );
      }),
      "bright",
      [0, 0.855, z],
      fix([0, 0.16, 0]),
    );
  });
  for (const z of spread(-0.6, 0.6, 5))
    k.put(
      k.shape("m10", () => F.bolt(0.012, 0.03)),
      "zinc",
      [0.076, 0.826, z],
      fix([0.12, 0.06, 0]),
      [0, Math.PI / 2, 0],
    );
  // Carcasa superior, travesaño y pupitre
  k.put(
    k.shape("carcasa", () =>
      F.extrude(
        F.cutShape([
          [-0.2, 0],
          [0.2, 0, 0.02],
          [0.26, 0.06, 0.03],
          [0.26, 0.4, 0.06],
          [0.16, 0.48, 0.06],
          [-0.2, 0.48, 0.03],
        ]),
        L + 0.1,
        0.004,
        6,
      ),
    ),
    "blue",
    [0, 1.62, 0],
    fix([0, 0.75, 0]),
  );
  const arm = fix([0.35, 0.2, 0.55]);
  k.put(
    k.shape("brazo", () =>
      F.sweep(
        [
          [0.1, 1.9, 0.86],
          [0.1, 1.9, 1.06],
          [0.36, 1.9, 1.06],
          [0.36, 1.58, 1.06],
        ],
        0.045,
        0.08,
        18,
      ),
    ),
    "cream",
    [0, 0, 0],
    arm,
  );
  k.block(
    "cream",
    [0.36, 1.42, 1.06],
    [0.13, 0.34, 0.4],
    arm,
    undefined,
    0.014,
  );
  k.block(
    "glass",
    [0.4265, 1.47, 1.06],
    [0.004, 0.17, 0.28],
    arm,
    undefined,
    0.002,
  );
  for (const z of spread(0.93, 1.13, 5))
    k.put(
      k.shape("tecla", () =>
        F.lathe(
          [
            [0, 0],
            [0.011, 0],
            [0.011, 0.008],
            [0, 0.01],
          ],
          16,
        ),
      ),
      "tool",
      [0.425, 1.32, z],
      arm,
      [0, Math.PI / 2, 0],
    );
  k.put(
    k.shape("seta", () =>
      F.lathe(
        [
          [0, 0],
          [0.012, 0],
          [0.012, 0.012],
          [0.024, 0.014],
          [0.022, 0.026],
          [0, 0.03],
        ],
        24,
      ),
    ),
    "yellow",
    [0.425, 1.32, 1.21],
    arm,
    [0, Math.PI / 2, 0],
  );
  // Pedal de mando con su manguera
  const foot = fix([0.35, 0, 0]);
  k.block(
    "yellow",
    [0.5, 0.045, -0.35],
    [0.2, 0.09, 0.17],
    foot,
    undefined,
    0.02,
  );
  k.block(
    "rubber",
    [0.545, 0.094, -0.35],
    [0.1, 0.012, 0.11],
    foot,
    [0, 0, -0.12],
    0.004,
  );
  k.put(
    k.shape("manguera", () =>
      F.sweep(
        [
          [0.4, 0.04, -0.35],
          [0.3, 0.012, -0.35],
          [0.24, 0.012, -0.5],
          [0.14, 0.012, -0.5],
        ],
        0.016,
        0.07,
        10,
      ),
    ),
    "rubber",
    [0, 0, 0],
    foot,
  );
  // Tope trasero con dos dedos
  k.beam(
    "tope",
    () => F.section.bar(0.06, 0.05, 0.004),
    "alu",
    [-0.42, yt - 0.03, -0.66],
    [-0.42, yt - 0.03, 0.66],
    fix([-0.35, 0, 0]),
  );
  for (const z of [-0.3, 0.3]) {
    k.block(
      "tool",
      [-0.4, yt + 0.02, z],
      [0.12, 0.05, 0.05],
      fix([-0.35, 0, 0]),
      undefined,
      0.004,
    );
    k.put(
      k.shape("dedo", () =>
        F.cut(
          [
            [0, -0.012],
            [0.14, -0.012],
            [0.14, 0.004],
            [0.12, 0.024],
            [0, 0.024],
          ],
          0.03,
        ),
      ),
      "bright",
      [-0.342, yt + 0.012, z],
      fix([-0.35, 0, 0]),
    );
  }

  // Trancha móvil con punzones y bridas
  const ram = k.rig(() => {
    const m = fix([0, 0.42, 0]),
      p = fix([0, 0.28, 0]);
    k.block("cream", [0, 0.47, 0], [0.1, 0.46, L + 0.08], m, undefined, 0.006);
    k.beam(
      "canto",
      () => F.section.bar(0.13, 0.05, 0.004),
      "tool",
      [0, 0.225, -L / 2],
      [0, 0.225, L / 2],
      m,
    );
    spread(-L / 2 + 0.25, L / 2 - 0.25, 3).forEach((z) =>
      k.put(
        k.shape("punzon", () =>
          F.extrude(
            F.cutShape([
              [-0.004, 0, 0.006],
              [0.004, 0, 0.006],
              [0.018, 0.03, 0.004],
              [0.024, 0.075, 0.02],
              [0.012, 0.12, 0.02],
              [0.012, 0.2],
              [-0.012, 0.2],
              [-0.012, 0.13, 0.02],
              [-0.02, 0.075, 0.02],
              [-0.018, 0.03, 0.004],
            ]),
            0.498,
            0.001,
            5,
          ),
        ),
        "bright",
        [0, 0, z],
        p,
      ),
    );
    for (const z of spread(-0.63, 0.63, 6)) {
      k.block(
        "navy",
        [0.032, 0.165, z],
        [0.04, 0.07, 0.13],
        fix([0.16, 0.34, 0]),
        undefined,
        0.005,
      );
      k.put(
        k.shape("m12", () => F.bolt(0.014, 0.05)),
        "zinc",
        [0.053, 0.165, z],
        fix([0.28, 0.34, 0]),
        [0, Math.PI / 2, 0],
      );
    }
    for (const s of [-1, 1])
      k.beam(
        "vastago",
        () => F.section.pipe(0.075),
        "bright",
        [0.03, 0.68, s * (L / 2 - 0.12)],
        [0.03, 0.85, s * (L / 2 - 0.12)],
        fix([0, 0.48, 0]),
        [1, 0, 0],
        0,
        14,
      );
  });

  // Chapa: se recalcula la sección con su radio interior en cada ángulo
  const N = 60,
    geo = new T.BufferGeometry(),
    count = (N * 2 + 2) * 6 + N * 12;
  const pos = new Float32Array(count * 3),
    nor = new Float32Array(count * 3),
    uv = new Float32Array(count * 2);
  geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new T.BufferAttribute(nor, 3));
  geo.setAttribute("uv", new T.BufferAttribute(uv, 2));
  const sheet = k.mesh(geo, "sheet", 0);
  sheet.frustumCulled = false;
  const edgeGeo = new T.BufferGeometry();
  edgeGeo.setAttribute(
    "position",
    new T.BufferAttribute(new Float32Array((8 + N * 8) * 3), 3),
  );
  edgeGeo.setAttribute(
    "aGone",
    new T.BufferAttribute(new Float32Array(8 + N * 8), 1),
  );
  const lines = new T.LineSegments(edgeGeo, lab.line);
  lines.frustumCulled = false;
  sheet.add(lines);
  // Más puntos en la zona que se curva
  const ss = spread(-1, 1, N + 1).map(
    (u) =>
      Math.sign(u) *
      (Math.abs(u) < 0.6
        ? (Math.abs(u) / 0.6) * 0.03
        : lerp(0.03, half, (Math.abs(u) - 0.6) / 0.4)),
  );
  let bent = -1;
  const shape = (a: number) => {
    if (a === bent) return;
    bent = a;
    const e = R * a,
      pts = ss.map((s) => {
        const q = Math.abs(s),
          g = Math.sign(s);
        const f = Math.min(q, e),
          w = a > 1e-4 ? f / R : 0;
        const x = a > 1e-4 ? R * Math.sin(w) : 0,
          y = a > 1e-4 ? R * (1 - Math.cos(w)) : 0,
          rest = a > 1e-4 ? q - f : q;
        return {
          x: g * (x + rest * Math.cos(a)),
          y: y + rest * Math.sin(a),
          nx: -g * Math.sin(w),
          ny: Math.cos(w),
          s,
        };
      });
    let i = 0,
      l = 0;
    const lp = edgeGeo.attributes.position.array as Float32Array;
    const v = (
      x: number,
      y: number,
      z: number,
      n: V,
      a1: number,
      b1: number,
    ) => {
      pos.set([x, y, z], i * 3);
      nor.set(n, i * 3);
      uv.set([a1, b1], i * 2);
      i++;
    };
    const quad = (
      A: V,
      B: V,
      C: V,
      D: V,
      na: V,
      nb: V,
      ua: number,
      ub: number,
    ) => {
      for (const [q, n, w] of [
        [A, na, ua],
        [B, na, ua],
        [C, nb, ub],
        [A, na, ua],
        [C, nb, ub],
        [D, nb, ub],
      ] as [V, V, number][])
        v(...q, n, q[2], w);
    };
    const seg = (a1: V, b1: V) => {
      lp.set([...a1, ...b1], l);
      l += 6;
    };
    const z = len / 2;
    for (let j = 0; j < N; j++) {
      const p = pts[j],
        q = pts[j + 1];
      const up = (o: typeof p, g: number, zz: number): V => [
        o.x + o.nx * (t / 2) * g,
        o.y + o.ny * (t / 2) * g,
        zz,
      ];
      quad(
        up(p, 1, -z),
        up(p, 1, z),
        up(q, 1, z),
        up(q, 1, -z),
        [p.nx, p.ny, 0],
        [q.nx, q.ny, 0],
        p.s,
        q.s,
      );
      quad(
        up(q, -1, -z),
        up(q, -1, z),
        up(p, -1, z),
        up(p, -1, -z),
        [-q.nx, -q.ny, 0],
        [-p.nx, -p.ny, 0],
        q.s,
        p.s,
      );
      quad(
        up(p, -1, z),
        up(q, -1, z),
        up(q, 1, z),
        up(p, 1, z),
        [0, 0, 1],
        [0, 0, 1],
        0,
        0,
      );
      quad(
        up(q, -1, -z),
        up(p, -1, -z),
        up(p, 1, -z),
        up(q, 1, -z),
        [0, 0, -1],
        [0, 0, -1],
        0,
        0,
      );
      for (const g of [-1, 1])
        for (const zz of [-z, z]) seg(up(p, g, zz), up(q, g, zz));
    }
    for (const [o, g] of [
      [pts[0], -1],
      [pts[N], 1],
    ] as const) {
      const a1: V = [o.x - o.nx * (t / 2), o.y - o.ny * (t / 2), -z * g],
        b1: V = [o.x + o.nx * (t / 2), o.y + o.ny * (t / 2), -z * g],
        n: V = [o.ny * g, -o.nx * g, 0];
      quad(a1, b1, [b1[0], b1[1], -b1[2]], [a1[0], a1[1], -a1[2]], n, n, 0, t);
      seg(a1, [a1[0], a1[1], -a1[2]]);
      seg(b1, [b1[0], b1[1], -b1[2]]);
    }
    for (const key of ["position", "normal", "uv"])
      geo.attributes[key].needsUpdate = true;
    edgeGeo.attributes.position.needsUpdate = true;
  };
  shape(0);
  const open = 0.24;
  return k.finish({
    view: { from: [2.7, 2.25, 2.55], to: [0.02, 0.98, 0.06] },
    ground: 0,
    shots: {
      0: { from: [1.75, 1.72, 1.75], to: [0.02, 0.98, 0.05] },
      1: { from: [0.85, 1.28, 1.42], to: [0, 0.98, 0.28] },
      2: { from: [2.2, 1.95, 2.1], to: [0.14, 1.0, 0.06] },
    },
    tips: [
      { at: [0.056, 0.9, 0.62], step: 0 },
      { at: [0.03, 1.18, 0.62], step: 0 },
      { at: [-0.22, yt + 0.02, 0.3], step: 0 },
    ],
    tick(p, boom) {
      const slide = 1 - ease(p / 0.6),
        b = ease((p - 1.12) / 0.7),
        a = (b * Math.PI) / 4;
      shape(a);
      const lift = ease((p - 2.3) / 0.25),
        out = ease((p - 2.45) / 0.55);
      // El vértice baja lo que marca el apoyo en los hombros de la matriz
      const drop =
        a > 1e-4
          ? R * (1 - Math.cos(a)) + (V0 / 2 - R * Math.sin(a)) * Math.tan(a)
          : 0;
      const y0 = yt + t / (2 * Math.cos(a)) - drop;
      sheet.position.set(
        slide * 0.6 + out * 0.36,
        y0 + lift * 0.05 + slide * 0.03 + boom * 0.22,
        0,
      );
      lines.visible = sheet.material === lab.plain.sheet;
      const down =
        p < 1
          ? open
          : p < 1.12
            ? lerp(open, 0, ease((p - 1) / 0.12))
            : ease((p - 2) / 0.3) * open;
      ram.position.y = y0 + t / 2 + down;
    },
  });
}
