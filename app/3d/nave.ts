import * as F from "./perfiles";
import { kit, range, spread, type Move, type Tip, type V } from "./kit";
import type { Lab } from "./materiales";

const HEB = () => F.section.I(0.26, 0.26, 0.01, 0.0175, 0.024);
const sq = (a: number, t: number) => () => F.section.tube(a, a, t);

export function nave(lab: Lab) {
  const k = kit(lab);
  const W = 7.5,
    bays = 5,
    gap = 5,
    z0 = (-bays * gap) / 2,
    zs = range(bays + 1).map((i) => z0 + i * gap);
  const face = W - 0.13, // cara interior del pilar
    low = 5.05,
    slope = 0.1,
    roof = (x: number) => 6.75 - Math.abs(x) * slope;
  const tilt = Math.atan(slope);
  const up = (s: number): V => [s * Math.sin(tilt), Math.cos(tilt), 0];
  /** Punto a una altura h sobre el eje del cordón, perpendicular a la cubierta. */
  const over = (x: number, h: number, z: number, s = Math.sign(x) || 1): V => [
    x + s * Math.sin(tilt) * h,
    roof(x) + Math.cos(tilt) * h,
    z,
  ];

  // Solera con sus juntas
  k.block(
    "concrete",
    [0, -0.15, 0],
    [17.6, 0.3, 27.4],
    undefined,
    undefined,
    0.03,
  );
  for (const z of zs)
    k.block(
      "grout",
      [0, 0.0005, z],
      [17.5, 0.003, 0.012],
      undefined,
      undefined,
      0,
    );
  for (const x of [-3.75, 0, 3.75])
    k.block(
      "grout",
      [x, 0.0005, 0],
      [0.012, 0.003, 27.3],
      undefined,
      undefined,
      0,
    );

  // Fase 1 · pernos y mortero de nivelación
  const bolts = [-0.2, 0.2].flatMap((x) => [-0.14, 0.14].map((z) => [x, z]));
  const holes = bolts.map(([x, z]): F.Hole => [x, z, 0.03]);
  zs.forEach((z, i) => {
    for (const s of [-1, 1]) {
      const t = i * 0.07 + (s > 0 ? 0 : 0.04),
        x = s * W;
      k.block(
        "grout",
        [x, 0.015, z],
        [0.56, 0.03, 0.46],
        { at: t, dur: 0.4, over: [0, 0.5, 0] },
        undefined,
        0.008,
      );
      for (const [a, b] of bolts)
        k.put(
          k.shape("stud", () => F.stud(0.024, 0.5)),
          "zinc",
          [x + a, -0.08, z + b],
          { at: t + 0.12, dur: 0.45, over: [0, 0.9, 0] },
          [Math.PI / 2, 0, 0],
        );

      // Fase 2 · el pilar llega con la placa y las cartelas soldadas
      const m: Move = {
        at: 1 + i * 0.09 + (s > 0 ? 0 : 0.045),
        dur: 0.42,
        over: [0, 4.5, 0],
        from: [s * 1.6, 1, 0],
        boom: [0, 0.7, 0],
      };
      k.put(
        k.shape("base", () => F.plate(0.52, 0.42, 0.025, { r: 0.012, holes })),
        "grey",
        [x, 0.0425, z],
        m,
        [Math.PI / 2, 0, 0],
      );
      k.beam("heb", HEB, "grey", [x, 0.055, z], [x, 6.12, z], m, [1, 0, 0]);
      for (const a of [-1, 1]) {
        k.put(
          k.shape("cartela", () =>
            F.cut(
              [
                [0, 0],
                [0.12, 0],
                [0.12, 0.03],
                [0.025, 0.2],
                [0, 0.2],
              ],
              0.012,
            ),
          ),
          "grey",
          [x + a * 0.13, 0.055, z],
          m,
          a > 0 ? [0, 0, 0] : [0, Math.PI, 0],
        );
        k.weld(
          [x + a * 0.13, 0.055, z - 0.13],
          [x + a * 0.13, 0.055, z + 0.13],
          [a, 0, 0],
          [0, 1, 0],
          0.009,
          m,
          "grey",
        );
        // Rigidizadores a la altura de la cercha
        for (const y of [low, roof(face)])
          k.put(
            k.shape("rigidizador", () =>
              F.plate(0.225, 0.12, 0.01, { r: 0.015 }),
            ),
            "grey",
            [x, y, z + a * 0.065],
            m,
            [Math.PI / 2, 0, 0],
          );
      }
      k.put(
        k.shape("tapa", () => F.plate(0.28, 0.28, 0.01)),
        "grey",
        [x, 6.125, z],
        m,
        [Math.PI / 2, 0, 0],
      );
      const n: Move = {
        at: m.at + 0.42,
        dur: 0.3,
        over: [0, 0.35, 0],
        turns: 3,
        boom: [0, 1.1, 0],
      };
      for (const [a, b] of bolts) {
        k.put(
          k.shape("w24", () => F.washer(0.024)),
          "zinc",
          [x + a, 0.055, z + b],
          n,
          [-Math.PI / 2, 0, 0],
        );
        k.put(
          k.shape("n24", () => F.nut(0.024)),
          "zinc",
          [x + a, 0.059, z + b],
          n,
          [-Math.PI / 2, 0, 0],
        );
      }
    }
  });

  // Fase 3 · cerchas de tubo, izadas enteras
  const n = 10,
    xs = spread(-face + 0.02, face - 0.02, n + 1);
  zs.forEach((z, i) => {
    const m: Move = {
      at: 2 + i * 0.1,
      dur: 0.45,
      over: [0, 3.6, 0],
      from: [0, 0.6, -1.5],
      boom: [0, 2.2, 0],
    };
    k.beam(
      "sq120",
      sq(0.12, 0.006),
      "grey",
      [xs[0], low, z],
      [xs[n], low, z],
      m,
    );
    for (const s of [-1, 1]) {
      k.beam(
        "sq120",
        sq(0.12, 0.006),
        "grey",
        [s * xs[n], roof(xs[n]), z],
        [0, roof(0), z],
        m,
        up(s),
      );
      k.put(
        k.shape("testa", () =>
          F.plate(0.2, 1.36, 0.02, {
            holes: spread(-0.6, 0.6, 5).flatMap((y) =>
              [-0.065, 0.065].map((x): F.Hole => [x, y, 0.022]),
            ),
          }),
        ),
        "grey",
        [s * (face - 0.01), 5.52, z],
        m,
        [0, Math.PI / 2, 0],
      );
      for (const y of spread(-0.6, 0.6, 5))
        for (const b of [-0.065, 0.065])
          k.bolted(
            0.02,
            0.0375,
            [s * (face - 0.02), 5.52 + y, z + b],
            [-s, 0, 0],
            { at: m.at + 0.42, dur: 0.3, boom: [0, 2.2, 0] },
          );
      // Empalme central con bridas
      for (const y of [low, roof(0) - 0.004])
        k.put(
          k.shape("brida", () =>
            F.plate(0.2, 0.2, 0.014, {
              holes: [-0.075, 0.075].flatMap((a) =>
                [-0.075, 0.075].map((b): F.Hole => [a, b, 0.018]),
              ),
            }),
          ),
          "grey",
          [s * 0.008, y, z],
          m,
          [0, Math.PI / 2, 0],
        );
    }
    for (const y of [low, roof(0) - 0.004])
      for (const a of [-0.075, 0.075])
        for (const b of [-0.075, 0.075])
          k.bolted(0.016, 0.03, [0.015, y + a, z + b], [1, 0, 0], {
            at: m.at + 0.4,
            dur: 0.3,
            boom: [0, 2.2, 0],
          });
    xs.forEach((x, j) => {
      const top: V = [x, roof(x) - 0.06, z],
        bot: V = [x, low + 0.06, z];
      if (j && j < n && j !== n / 2)
        k.beam("sq60", sq(0.06, 0.004), "grey", bot, top, m, [0, 0, 1]);
      if (j < n) {
        const x2 = xs[j + 1];
        const a: V =
            j % 2 ? [x + 0.05, low + 0.06, z] : [x + 0.05, roof(x) - 0.065, z],
          b: V =
            j % 2
              ? [x2 - 0.05, roof(x2) - 0.065, z]
              : [x2 - 0.05, low + 0.06, z];
        k.beam("sq70", sq(0.07, 0.004), "grey", a, b, m, [0, 0, 1]);
      }
    });
  });

  // Fase 4 · correas en Z sobre ejiones
  const lines = [...xs.filter((x) => Math.abs(x) > 0.1), -0.22, 0.22];
  lines.forEach((x, j) => {
    const s = Math.sign(x);
    range(bays).forEach((b) => {
      const c = over(x, 0.162, zs[b] + gap / 2, s);
      const m: Move = {
        at: 3 + b * 0.08 + (j % 6) * 0.03,
        dur: 0.42,
        over: [0, 2.2, 0],
        from: [0, 0.5, -1],
        boom: [0, 3.2, 0],
      };
      k.beam(
        "z200",
        () => F.section.Z(0.2, 0.06, 0.018, 0.003),
        "galv",
        [c[0], c[1], c[2] - gap / 2 + 0.004],
        [c[0], c[1], c[2] + gap / 2 - 0.004],
        m,
        up(s),
      );
    });
    for (const z of zs) {
      const c = over(x, 0.14, z, s);
      k.put(
        k.shape("ejion", () => F.section_L()),
        "grey",
        [c[0] - s * 0.008, c[1], z],
        { at: 3, dur: 0.3, over: [0, 1, 0], boom: [0, 2.7, 0] },
        k.aim([0, 0, 1], up(s)),
      );
    }
  });
  // Correas de fachada, en C
  for (const s of [-1, 1])
    for (const y of [2.75, 4.2, 5.7])
      range(bays).forEach((b) =>
        k.beam(
          "c200",
          () => F.section.C(0.2, 0.06, 0.018, 0.003),
          "galv",
          [s * (W + 0.23), y, zs[b] + 0.004],
          [s * (W + 0.23), y, zs[b + 1] - 0.004],
          {
            at: 3.35 + b * 0.05,
            dur: 0.4,
            from: [s * 1.8, 0, 0],
            boom: [s * 1.4, 0.7, 0],
          },
          [s, 0, 0],
        ),
      );

  // Fase 5 · tensores y vigas de atado
  const tie = (a: V, b: V, off: V, at: number, boom: V) => {
    const p = a.map((v, i) => v + off[i]) as V,
      q = b.map((v, i) => v + off[i]) as V,
      mid = p.map((v, i) => v + (q[i] - v) * 0.3) as V;
    const d = q.map((v, i) => v - p[i]) as V,
      l = Math.hypot(...d),
      u = d.map((v) => v / l) as V;
    const m: Move = {
      at,
      dur: 0.45,
      from: [off[0] * 30, 0.9, off[2] * 30],
      boom,
    };
    k.beam(
      "tensor",
      () => F.section.pipe(0.022),
      "zinc",
      p,
      q,
      m,
      [0, 1, 0],
      0,
      8,
    );
    k.beam(
      "manguito",
      () => F.section.pipe(0.046),
      "zinc",
      mid.map((v, i) => v - u[i] * 0.14) as V,
      mid.map((v, i) => v + u[i] * 0.14) as V,
      m,
      [0, 1, 0],
      0.004,
      3,
    );
  };
  for (const [b, w] of [
    [0, 0],
    [bays - 1, 0.2],
  ]) {
    const a = zs[b],
      c = zs[b + 1];
    for (const s of [-1, 1]) {
      const out: V = [s * 1.0, 0.7, 0];
      for (const [y1, y2, o] of [
        [0.45, 4.75, 0.02],
        [4.75, 0.45, -0.02],
      ]) {
        tie(
          [s * W, y1, a + 0.32],
          [s * W, y2, c - 0.32],
          [s * o, 0, 0],
          4.15 + w,
          out,
        );
      }
      for (const [y, v] of [
        [0.45, -1],
        [4.75, 1],
      ])
        for (const [z, d] of [
          [a, 1],
          [c, -1],
        ])
          k.put(
            k.shape("cartela2", () =>
              F.cut(
                [
                  [0, -0.16],
                  [0.16, -0.16],
                  [0.42, 0.04],
                  [0.36, 0.14],
                  [0, 0.14],
                ],
                0.012,
                [[0.31, 0.03, 0.026]],
              ),
            ),
            "grey",
            [s * W, y, z + d * 0.005],
            { at: 4.05 + w, dur: 0.35, from: [s * 0.8, 0, 0], boom: out },
            k.aim([d * v, 0, 0], [0, -v, 0]),
          );
      // Cruz en el plano de cubierta
      for (const [p, q] of [
        [xs[10], xs[8]],
        [xs[8], xs[6]],
      ])
        for (const o of [0.02, -0.02]) {
          const y = (x: number) => roof(x) - 0.02 + o;
          const [i, j] = o > 0 ? [p, q] : [q, p];
          tie(
            [s * i, y(i), a + 0.08],
            [s * j, y(j), c - 0.08],
            [0, 0, 0],
            4.45 + w,
            [0, 2.7, 0],
          );
        }
    }
  }
  for (const s of [-1, 1])
    range(bays).forEach((b) => {
      const m: Move = {
        at: 4 + b * 0.04,
        dur: 0.4,
        over: [0, 1.6, 0],
        boom: [0, 1.5, 0],
      };
      k.beam(
        "sq120",
        sq(0.12, 0.006),
        "grey",
        [s * W, 5.93, zs[b] + 0.017],
        [s * W, 5.93, zs[b + 1] - 0.017],
        m,
      );
      for (const [z, d] of [
        [zs[b], 1],
        [zs[b + 1], -1],
      ])
        k.put(
          k.shape("placa", () => F.plate(0.2, 0.2, 0.012)),
          "grey",
          [s * W, 5.93, z + d * 0.011],
          m,
        );
    });

  // Fase 6 · cubierta; el primer vano queda abierto para ver la estructura
  const first = zs[1] + 0.12,
    rows = 20,
    slopeLen = 7.86;
  const sheetAt = (s: number, z: number, h: number): [V, V] => {
    const a = over(s * 0.05, h, z, s),
      b: V = [
        a[0] + s * Math.cos(tilt) * slopeLen,
        a[1] - Math.sin(tilt) * slopeLen,
        z,
      ];
    return [a, b];
  };
  range(rows).forEach((j) => {
    for (const s of [-1, 1]) {
      const [a, b] = sheetAt(s, first + 0.5 + j, 0.266);
      const light = j % 5 === 2;
      k.beam(
        "greca",
        () => F.section.greca(1.0, 5, 0.04, 0.004),
        light ? "clear" : "white",
        a,
        b,
        {
          at: 5 + (j / rows) * 0.55 + (s > 0 ? 0 : 0.04),
          dur: 0.36,
          over: [0, 2.6, 0],
          from: [s * 0.8, 0, 0],
          boom: [s * 0.9, 5, 0],
        },
        up(s),
      );
    }
  });
  const zA = first,
    zB = first + rows;
  const cap = () =>
    F.ribbon(
      [
        [-0.34, -0.052],
        [-0.32, -0.032],
        [0, 0],
        [0.32, -0.032],
        [0.34, -0.052],
      ],
      0.004,
    );
  range(4).forEach((i) =>
    k.beam(
      "cumbrera",
      cap,
      "blue",
      [0, roof(0) + 0.345, zA + i * 5],
      [0, roof(0) + 0.345, zA + i * 5 + 4.99],
      { at: 5.6 + i * 0.03, dur: 0.36, over: [0, 1.6, 0], boom: [0, 5.9, 0] },
    ),
  );
  // Canalones y bajantes
  for (const s of [-1, 1]) {
    const gy = roof(7.8) + 0.1;
    k.beam(
      "canalon",
      () =>
        F.ribbon(
          [
            [-0.1, 0.13],
            [-0.1, 0],
            [0.1, 0],
            [0.1, 0.15],
            [0.085, 0.15],
          ],
          0.004,
        ),
      "blue",
      [s * 7.99, gy, zA - 0.05],
      [s * 7.99, gy, zB + 0.06],
      { at: 6.55, dur: 0.38, from: [s * 1.6, 0, 0], boom: [s * 3.4, 3, 0] },
      [0, 1, 0],
    );
    for (const z of [zA + 0.25, zB - 0.4])
      k.put(
        k.shape(`bajante${s}`, () =>
          F.sweep(
            [
              [0, 0, 0],
              [0, -0.22, 0],
              [s * -0.07, -0.42, 0],
              [s * -0.07, -gy + 0.24, 0],
              [s * 0.1, -gy + 0.06, 0],
            ],
            0.1,
            0.09,
            18,
          ),
        ),
        "blue",
        [s * 7.99, gy, z],
        { at: 6.62, dur: 0.36, from: [s * 1.6, 0, 0], boom: [s * 3.4, 1, 0] },
      );
  }

  // Fase 7 · zócalo de hormigón y chapa de fachada
  for (const s of [-1, 1]) {
    for (const b of range(bays - 1))
      for (const r of [0, 1])
        k.block(
          "concrete",
          [s * (W + 0.21), 0.6 + r * 1.2, zs[b + 1] + gap / 2],
          [0.16, 1.19, gap - 0.012],
          {
            at: 6 + b * 0.05 + r * 0.12,
            dur: 0.4,
            over: [0, 1.6, 0],
            from: [s * 1.6, 0, 0],
            boom: [s * 2.6, 0, 0],
          },
          undefined,
          0.012,
        );
    range(rows).forEach((j) => {
      const x = s * (W + 0.345),
        z = first + 0.5 + j;
      k.beam(
        "greca",
        () => F.section.greca(1.0, 5, 0.04, 0.004),
        "white",
        [x, 2.3, z],
        [x, 6.12, z],
        {
          at: 6.25 + (j / rows) * 0.35,
          dur: 0.34,
          from: [s * 2.2, 0, 0],
          boom: [s * 3, 1, 0],
        },
        [s, 0, 0],
      );
    });
    // Remate de esquina en el corte de obra y en el fondo
    for (const [z, d] of [
      [zA - 0.004, 1],
      [zB + 0.21, -1],
    ])
      k.beam(
        "esquina",
        () => F.section.L(0.13, 0.13, 0.004),
        "blue",
        [s * (W + 0.392), 2.29, z],
        [s * (W + 0.392), 6.16, z],
        { at: 6.64, dur: 0.34, from: [s * 1.4, 0, 0], boom: [s * 3.4, 1, 0] },
        [0, 0, d],
      );
  }
  // Hastial del fondo
  const zE = zs[bays];
  for (const x of [-2.5, 2.5]) {
    const m: Move = { at: 1.55, dur: 0.4, over: [0, 4, 0], boom: [0, 0.7, 0] };
    k.beam(
      "heb16",
      () => F.section.I(0.16, 0.16, 0.008, 0.013, 0.015),
      "grey",
      [x, 0.03, zE + 0.1],
      [x, 4.98, zE + 0.1],
      m,
      [0, 0, 1],
    );
    k.put(
      k.shape("base2", () => F.plate(0.3, 0.3, 0.02)),
      "grey",
      [x, 0.02, zE + 0.1],
      m,
      [Math.PI / 2, 0, 0],
    );
  }
  for (const [i, x] of [-5.05, 0, 5.05].entries())
    for (const r of [0, 1])
      k.block(
        "concrete",
        [x, 0.6 + r * 1.2, zE + 0.27],
        [5.035, 1.19, 0.16],
        {
          at: 6.05 + i * 0.06 + r * 0.12,
          dur: 0.4,
          over: [0, 1.6, 0],
          from: [0, 0, 1.6],
          boom: [0, 0, 3],
        },
        undefined,
        0.012,
      );
  range(15).forEach((j) => {
    const x = -7 + j;
    k.beam(
      "greca",
      () => F.section.greca(1.0, 5, 0.04, 0.004),
      "white",
      [x, 2.3, zE + 0.37],
      [x, Math.round((roof(Math.abs(x) + 0.5) + 0.24) * 100) / 100, zE + 0.37],
      { at: 6.3 + j * 0.018, dur: 0.34, from: [0, 0, 2.2], boom: [0, 0, 3.6] },
      [0, 0, 1],
    );
  });
  for (const s of [-1, 1])
    for (const [z, d] of [
      [zA - 0.03, 1],
      [zB + 0.03, -1],
    ]) {
      const [a, b] = sheetAt(s, z, 0.32);
      k.beam(
        "borde",
        () => F.section.L(0.2, 0.2, 0.004),
        "blue",
        [a[0], a[1], z],
        [b[0], b[1], z],
        { at: 6.62, dur: 0.34, over: [0, 1.3, 0], boom: [s * 0.9, 5.6, 0] },
        [d * 0, -1, 0],
      );
    }

  const tips: Tip[] = [
    { at: [W, 0.1, z0 - 0.15], step: 1 },
    { at: [W, 3.1, z0 - 0.13], step: 1 },
    { at: [face - 0.05, 5.5, z0 - 0.1], step: 2 },
    { at: [0.6, low, z0 - 0.06], step: 2 },
    { at: [xs[8], roof(xs[8]) + 0.2, z0 + 1.6], step: 3 },
    { at: [W + 0.05, 2.6, z0 + 2.5], step: 4 },
  ];
  return k.finish({
    view: { from: [31, 15.4, -35.5], to: [0.6, 2.35, -1.1] },
    shots: {
      0: { from: [15.5, 5.2, -21.5], to: [5.2, 0.3, -9.5] },
      2: { from: [25, 12, -34], to: [0.2, 3.3, -2.5] },
    },
    tips,
    ground: -0.3,
  });
}
