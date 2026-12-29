import * as F from "./perfiles";
import { kit, range, spread, type Move, type V } from "./kit";
import type { Lab } from "./materiales";

export function marquesina(lab: Lab) {
  const k = kit(lab);
  const zs = spread(-6, 6, 4),
    xc = -2.1,
    a0 = -2.95,
    a1 = 3.5,
    slope = 0.07,
    ang = Math.atan(slope);
  /** Cara superior de la viga. */
  const top = (x: number) => 3.42 + (x - xc) * slope;
  const up: V = [-Math.sin(ang), Math.cos(ang), 0];
  const on = (x: number, h: number, z: number): V => [
    x + up[0] * h,
    top(x) + up[1] * h,
    z,
  ];
  k.block(
    "concrete",
    [0.1, -0.11, 0],
    [7.8, 0.22, 14.6],
    undefined,
    undefined,
    0.02,
  );
  for (const z of [-3.6, 0, 3.6])
    k.block(
      "grout",
      [0.1, 0.0005, z],
      [7.7, 0.003, 0.01],
      undefined,
      undefined,
      0,
    );
  const bolts = [-0.19, 0.19].flatMap((x) => [-0.13, 0.13].map((z) => [x, z]));
  const cap = [-0.17, 0.17].flatMap((x) => [-0.09, 0.09].map((z) => [x, z]));
  zs.forEach((z, i) => {
    const m: Move = {
      at: i * 0.1,
      dur: 0.48,
      over: [0, 3, 0],
      from: [-1.2, 0.4, 0],
      boom: [0, 0.45, 0],
    };
    k.block(
      "grout",
      [xc, 0.012, z],
      [0.54, 0.025, 0.42],
      undefined,
      undefined,
      0.006,
    );
    k.put(
      k.shape("base", () =>
        F.plate(0.5, 0.38, 0.022, {
          r: 0.01,
          holes: bolts.map(([x, y]): F.Hole => [x, y, 0.026]),
        }),
      ),
      "grey",
      [xc, 0.036, z],
      m,
      [Math.PI / 2, 0, 0],
    );
    k.beam(
      "heb240",
      () => F.section.I(0.24, 0.24, 0.01, 0.017, 0.021),
      "grey",
      [xc, 0.047, z],
      [xc, 3.0, z],
      m,
      [1, 0, 0],
    );
    for (const s of [-1, 1]) {
      k.put(
        k.shape("cart", () =>
          F.cut(
            [
              [0, 0],
              [0.11, 0],
              [0.11, 0.03],
              [0.022, 0.18],
              [0, 0.18],
            ],
            0.012,
          ),
        ),
        "grey",
        [xc + s * 0.12, 0.047, z],
        m,
        s > 0 ? [0, 0, 0] : [0, Math.PI, 0],
      );
      k.weld(
        [xc + s * 0.12, 0.047, z - 0.12],
        [xc + s * 0.12, 0.047, z + 0.12],
        [s, 0, 0],
        [0, 1, 0],
        0.009,
        m,
        "grey",
      );
    }
    for (const [x, b] of bolts) {
      k.put(
        k.shape("stud", () => F.stud(0.022, 0.32)),
        "zinc",
        [xc + x, -0.03, z + b],
        undefined,
        [Math.PI / 2, 0, 0],
      );
      const n: Move = {
        at: m.at + 0.44,
        dur: 0.3,
        over: [0, 0.3, 0],
        turns: 3,
        boom: [0, 0.8, 0],
      };
      k.put(
        k.shape("w22", () => F.washer(0.022)),
        "zinc",
        [xc + x, 0.047, z + b],
        n,
        [-Math.PI / 2, 0, 0],
      );
      k.put(
        k.shape("n22", () => F.nut(0.022)),
        "zinc",
        [xc + x, 0.0505, z + b],
        n,
        [-Math.PI / 2, 0, 0],
      );
    }
    k.put(
      k.shape("tapa", () =>
        F.plate(0.44, 0.26, 0.018, {
          holes: cap.map(([x, y]): F.Hole => [x, y, 0.022]),
        }),
      ),
      "grey",
      [xc, 3.009, z],
      m,
      [Math.PI / 2, 0, 0],
    );

    // Viga armada de canto variable: alma cortada y alas soldadas
    const v: Move = {
      at: 1 + i * 0.1,
      dur: 0.52,
      over: [0, 1.9, 0],
      from: [1.4, 0.4, 0],
      boom: [0, 1.15, 0],
    };
    const bottom: [number, number][] = [
      [a0, top(a0) - 0.17],
      [xc - 0.24, 3.036],
      [xc + 0.24, 3.036],
      [a1, top(a1) - 0.15],
    ];
    k.put(
      k.shape("alma", () =>
        F.cut([...bottom, [a1, top(a1) - 0.006], [a0, top(a0) - 0.006]], 0.01),
      ),
      "grey",
      [0, 0, z],
      v,
    );
    k.beam(
      "alaS",
      () => F.section.bar(0.19, 0.014),
      "grey",
      on(a0, -0.007, z),
      on(a1, -0.007, z),
      v,
    );
    bottom.slice(1).forEach((q, j) => {
      const p = bottom[j];
      k.beam(
        "alaI",
        () => F.section.bar(j === 1 ? 0.24 : 0.19, 0.016),
        "grey",
        [p[0], p[1] - 0.008, z],
        [q[0], q[1] - 0.008, z],
        v,
      );
    });
    for (const s of [-1, 1]) {
      for (const x of [-0.12, 0.12])
        k.put(
          k.shape(`rig${x}`, () =>
            F.plate(0.085, top(xc + x) - 3.05, 0.012, { r: 0.01 }),
          ),
          "grey",
          [xc + x, (top(xc + x) + 3.02) / 2, z + s * 0.048],
          v,
          [0, Math.PI / 2, 0],
        );
      k.weld(
        [a0 + 0.1, top(a0 + 0.1) - 0.0145, z + s * 0.005],
        [a1 - 0.1, top(a1 - 0.1) - 0.0145, z + s * 0.005],
        [0, 0, s],
        [-up[0], -up[1], 0],
        0.007,
        v,
        "grey",
      );
    }
    k.put(
      k.shape("testero", () => F.plate(0.19, 0.17, 0.01)),
      "grey",
      [a1 + 0.004, top(a1) - 0.08, z],
      v,
      [0, Math.PI / 2, 0],
    );
    for (const [x, b] of cap)
      k.bolted(0.02, 0.034, [xc + x, 3.036, z + b], [0, 1, 0], {
        at: v.at + 0.42,
        dur: 0.3,
        boom: [0, 0.9, 0],
      });
  });
  // Correas en Z con sus ejiones
  const xs = spread(a0 + 0.18, a1 - 0.14, 7);
  xs.forEach((x, j) => {
    range(3).forEach((i) => {
      const c = on(x, 0.08, 0);
      k.beam(
        "z160",
        () => F.section.Z(0.16, 0.055, 0.016, 0.003),
        "galv",
        [c[0], c[1], zs[i] + (i ? 0.003 : -0.55)],
        [c[0], c[1], zs[i + 1] + (i < 2 ? -0.003 : 0.55)],
        {
          at: 2 + j * 0.05 + i * 0.09,
          dur: 0.45,
          over: [0, 1.3, 0],
          from: [0, 0.2, -0.9],
          boom: [0, 1.75, 0],
        },
        up,
      );
    });
    for (const z of zs) {
      const c = on(x, 0, z);
      k.put(
        k.shape("ejion", () => F.section_L()),
        "grey",
        [c[0] + 0.004, c[1], z],
        { at: 1.6, dur: 0.3, over: [0, 0.5, 0], boom: [0, 1.4, 0] },
        k.aim([0, 0, 1], up),
      );
    }
  });
  // Cubierta
  range(13).forEach((j) => {
    const z = -6 + j;
    k.beam(
      "greca",
      () => F.section.greca(1, 5, 0.04, 0.004),
      j % 4 === 2 ? "clear" : "grey",
      on(a0 - 0.1, 0.166, z),
      on(a1 + 0.06, 0.166, z),
      {
        at: 3 + j * 0.042,
        dur: 0.42,
        over: [0, 1.4, 0],
        from: [0.9, 0, 0],
        boom: [0, 2.5, 0],
      },
      up,
    );
  });
  // Remates: frontal, laterales, canalón y bajantes
  const r = (boom: V, from: V): Move => ({ at: 4.05, dur: 0.5, from, boom });
  const f = on(a1 + 0.1, 0, 0);
  k.beam(
    "frontal",
    () =>
      F.ribbon(
        [
          [0.09, -0.17],
          [0, -0.17],
          [0, 0.25],
          [0.09, 0.25],
        ],
        0.004,
      ),
    "blue",
    [f[0] + 0.03, f[1], 6.62],
    [f[0] + 0.03, f[1], -6.62],
    r([0.9, 1.6, 0], [1.4, 0, 0]),
  );
  for (const s of [-1, 1])
    k.beam(
      "lateral",
      () =>
        F.ribbon(
          [
            [0.09, -0.17],
            [0, -0.17],
            [0, 0.25],
            [0.09, 0.25],
          ],
          0.004,
        ),
      "blue",
      s > 0 ? on(a0 - 0.14, 0, 6.62) : on(a1 + 0.13, 0, -6.62),
      s > 0 ? on(a1 + 0.13, 0, 6.62) : on(a0 - 0.14, 0, -6.62),
      r([0, 1.7, s * 0.8], [0, 0, s * 1.4]),
      up,
    );
  const g = on(a0 - 0.16, 0, 0);
  k.beam(
    "canalon",
    () =>
      F.ribbon(
        [
          [-0.09, 0.15],
          [-0.09, 0],
          [0.09, 0],
          [0.09, 0.12],
        ],
        0.004,
      ),
    "galv",
    [g[0], g[1] - 0.02, -6.6],
    [g[0], g[1] - 0.02, 6.6],
    r([-0.8, 1.2, 0], [-1.2, 0, 0]),
  );
  for (const z of [zs[0], zs[3]])
    k.put(
      k.shape("bajante", () =>
        F.sweep(
          [
            [g[0], g[1] - 0.02, 0.2],
            [g[0], g[1] - 0.2, 0.2],
            [xc - 0.18, 2.72, 0.2],
            [xc - 0.18, 0.2, 0.2],
            [xc - 0.34, 0.07, 0.2],
          ],
          0.09,
          0.09,
          18,
        ),
      ),
      "galv",
      [0, 0, z],
      { ...r([-0.8, 0.4, 0], [-1.2, 0, 0]), at: 4.3 },
    );
  return k.finish({
    view: { from: [11.2, 6.2, 15.4], to: [0.35, 1.72, 0.3] },
    ground: -0.22,
    shots: { 1: { from: [8.2, 4.4, 15.8], to: [0.2, 2.1, 0.8] } },
    tips: [
      { at: [xc + 0.15, 0.12, 6.1], step: 0 },
      { at: [xc + 0.2, 3.02, 6.12], step: 1 },
      { at: [1.4, top(1.4) - 0.13, 6.05], step: 1 },
      { at: [xs[5], top(xs[5]) + 0.1, 6.5], step: 2 },
    ],
  });
}
