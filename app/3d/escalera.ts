import * as F from "./perfiles";
import { kit, range, spread, type Move, type V } from "./kit";
import type { Lab } from "./materiales";

export function escalera(lab: Lab) {
  const k = kit(lab);
  const n = 13,
    rise = 0.178,
    run = 0.27,
    W = 0.47, // de eje a cara interior de la zanca
    x0 = -1.95,
    H = (n + 1) * rise;
  const nose = (i: number): [number, number] => [x0 + i * run, (i + 1) * rise];
  const th = Math.atan2(rise, run),
    c = Math.cos(th),
    s0 = Math.sin(th),
    up: V = [-s0, c, 0];
  k.block(
    "concrete",
    [0.15, -0.09, 0],
    [5.6, 0.18, 2.4],
    undefined,
    undefined,
    0.02,
  );

  // Zancas UPN 200 con corte a nivel en el suelo y a plomo en el rellano
  const xl = x0 + n * run + 0.02, // arranque del rellano
    y = (x: number) => (x - x0) * (rise / run) + rise * 0.52;
  const pa: V = [x0 + 0.02, y(x0 + 0.02), 0],
    foot = pa[1] / s0; // distancia al suelo a lo largo de la zanca
  const a: V = [pa[0] - c * foot, 0, 0],
    b: V = [xl, y(xl), 0],
    len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (const s of [-1, 1]) {
    const m: Move = {
      at: 0.34 + (s + 1) * 0.05,
      dur: 0.5,
      from: [0, 0, s * 1.5],
      over: [0, 0.5, 0],
      boom: [0, 0, s * 0.6],
    };
    const flip = s > 0;
    const geo = k.shape(`zanca${s}`, () => {
      const g = F.extrude(F.section.U(0.2, 0.075, 0.0085, 0.0115), len, 0, 5);
      const A = -c / s0,
        B = s0 / c;
      return flip ? F.miter(g, len, -B, -A) : F.miter(g, len, A, B);
    });
    k.put(
      geo,
      "navy",
      [(a[0] + b[0]) / 2, b[1] / 2, s * W],
      m,
      k.aim(flip ? [-c, -s0, 0] : [c, s0, 0], up),
    );
    // Pie: placa y dos anclajes
    k.put(
      k.shape("pie", () =>
        F.plate(0.36, 0.13, 0.012, {
          r: 0.006,
          holes: [
            [-0.14, 0.035, 0.016],
            [0.14, 0.035, 0.016],
          ],
        }),
      ),
      "navy",
      [a[0] + 0.005, 0.006, s * (W + 0.045)],
      m,
      [Math.PI / 2, 0, 0],
    );
    for (const q of [-0.14, 0.14])
      k.put(
        k.shape("ancla", () => F.bolt(0.014, 0.09)),
        "zinc",
        [a[0] + 0.005 + q, 0.0125, s * (W + 0.045) + 0.035],
        {
          at: 0.8,
          dur: 0.2,
          over: [0, 0.3, 0],
          turns: 3,
          boom: [0, 0.25, s * 0.6],
        },
        [-Math.PI / 2, 0, 0],
      );
  }
  // Rellano: bastidor UPN, soportes y arriostrado
  const L = 1.15,
    x1 = xl + L,
    yl = H - 0.03 - 0.08;
  const land: Move = {
    at: 0,
    dur: 0.5,
    over: [0, 1.3, 0],
    from: [0.9, 0, 0],
    boom: [0.7, 0, 0],
  };
  const upn = () => F.section.U(0.16, 0.065, 0.0075, 0.0105);
  k.beam(
    "upn160",
    upn,
    "navy",
    [xl, yl, -W - 0.075],
    [xl, yl, W + 0.075],
    land,
  );
  k.beam(
    "upn160",
    upn,
    "navy",
    [x1, yl, W + 0.075],
    [x1, yl, -W - 0.075],
    land,
  );
  for (const s of [-1, 1]) {
    k.beam(
      "upn160L",
      upn,
      "navy",
      s > 0
        ? [x1 - 0.008, yl, s * (W + 0.075)]
        : [xl + 0.008, yl, s * (W + 0.075)],
      s > 0
        ? [xl + 0.008, yl, s * (W + 0.075)]
        : [x1 - 0.008, yl, s * (W + 0.075)],
      land,
    );
    for (const x of [x1 - 0.06, xl + 0.09]) {
      k.beam(
        "sq100",
        () => F.section.tube(0.1, 0.1, 0.005),
        "navy",
        [x, 0.012, s * (W + 0.02)],
        [x, yl - 0.08, s * (W + 0.02)],
        land,
        [1, 0, 0],
      );
      k.put(
        k.shape("base", () =>
          F.plate(0.2, 0.2, 0.012, {
            r: 0.006,
            holes: [
              [-0.075, -0.075, 0.014],
              [0.075, -0.075, 0.014],
              [0.075, 0.075, 0.014],
              [-0.075, 0.075, 0.014],
            ],
          }),
        ),
        "navy",
        [x, 0.006, s * (W + 0.02)],
        land,
        [Math.PI / 2, 0, 0],
      );
      for (const [p, q] of [
        [-1, -1],
        [1, 1],
        [-1, 1],
        [1, -1],
      ])
        k.put(
          k.shape("ancla", () => F.bolt(0.014, 0.09)),
          "zinc",
          [x + p * 0.075, 0.0125, s * (W + 0.02) + q * 0.075],
          {
            at: 0.46,
            dur: 0.25,
            over: [0, 0.3, 0],
            turns: 3,
            boom: [0.7, 0.2, 0],
          },
          [-Math.PI / 2, 0, 0],
        );
    }
    const lb = (y1: number, y2: number, o: number) =>
      k.beam(
        "cruz",
        () => F.section.bar(0.05, 0.008),
        "navy",
        [xl + 0.11, y1, s * (W + 0.02 + o)],
        [x1 - 0.08, y2, s * (W + 0.02 + o)],
        land,
        [0, 0, 1],
      );
    lb(0.35, yl - 0.25, s * 0.054);
    lb(yl - 0.25, 0.35, s * 0.0625);
  }
  // Peldaños de rejilla con sus testeros atornillados
  range(n).forEach((i) => {
    const [x, h] = nose(i),
      m: Move = {
        at: 1 + i * 0.045,
        dur: 0.4,
        over: [0, 0.6, 0],
        from: [-0.35, 0, 0],
        boom: [0, 0.42, 0],
      };
    k.put(
      k.shape("peldano", () => F.grating(0.27, W * 2 - 0.012)),
      "galv",
      [x + 0.12, h, 0],
      m,
    );
    k.beam(
      "mamperlan",
      () =>
        F.ribbon(
          [
            [0.026, 0],
            [0, 0],
            [0, -0.032],
          ],
          0.003,
        ),
      "alu",
      [x - 0.018, h + 0.002, -W + 0.006],
      [x - 0.018, h + 0.002, W - 0.006],
      m,
    );
    for (const s of [-1, 1]) {
      k.put(
        k.shape("testero", () =>
          F.plate(0.25, 0.07, 0.004, {
            r: 0.004,
            holes: [
              [-0.085, -0.012, 0.013],
              [0.085, -0.012, 0.013],
            ],
          }),
        ),
        "galv",
        [x + 0.12, h - 0.034, s * (W - 0.003)],
        m,
      );
      for (const q of [-0.085, 0.085])
        k.bolted(
          0.012,
          0.013,
          [x + 0.12 + q, h - 0.046, s * (W - 0.005)],
          [0, 0, -s],
          { at: m.at + 0.36, dur: 0.24, boom: [0, 0.42, 0] },
        );
    }
  });
  k.put(
    k.shape("suelo", () => F.grating(L - 0.02, W * 2 + 0.12)),
    "galv",
    [xl + L / 2, H, 0],
    { at: 1.6, dur: 0.38, over: [0, 0.8, 0], boom: [0.7, 0.5, 0] },
  );

  // Barandilla de tubo inoxidable, curvada en los quiebros
  const slope = rise / run;
  for (const s of [-1, 1]) {
    const z = s * (W + 0.1),
      m = (at: number): Move => ({
        at,
        dur: 0.42,
        over: [0, 0.7, 0],
        from: [0, 0, s * 0.3],
        boom: [0, 0.5, s * 0.95],
      });
    const line = (x: number) => (x - x0) * slope + rise;
    // Donde la línea inclinada alcanza la altura del rellano
    const bend = x0 + (H + 0.1 - rise) / slope;
    const posts = [0.35, 3.9, 7.45, 11].map((i) => x0 + i * run);
    const post = (x: number, y0: number, y1: number, t: number) => {
      k.beam(
        "montante",
        () => F.section.pipe(0.0424, 0.002),
        "inox",
        [x, y0, z],
        [x, y1, z],
        m(t),
        [1, 0, 0],
        0,
        10,
      );
      k.put(
        k.shape("pletina", () =>
          F.plate(0.07, 0.15, 0.01, {
            r: 0.008,
            holes: [
              [0, 0.05, 0.012],
              [0, -0.05, 0.012],
            ],
          }),
        ),
        "inox",
        [x, y0 + 0.07, s * (W + 0.0755)],
        m(t),
      );
      for (const q of [-0.052, 0.052])
        k.put(
          k.shape("m12", () => F.bolt(0.01, 0.03)),
          "zinc",
          [x + (q > 0 ? 0.027 : -0.027), y0 + 0.07 + q, s * (W + 0.081)],
          { ...m(t + 0.3), dur: 0.25, turns: 3 },
          s > 0 ? [0, 0, 0] : [0, Math.PI, 0],
        );
    };
    posts.forEach((x, i) =>
      post(x, line(x) - 0.2, line(x) + 0.92, 2 + i * 0.05),
    );
    for (const [i, x] of [bend + 0.06, x1 - 0.06].entries())
      post(x, H - 0.17, H + 1.0, 2.2 + i * 0.05);
    const h = (x: number, d: number) => line(x) + d;
    // Pasamanos con los extremos vueltos hacia el montante
    const top: V[] = [
      [posts[0] - 0.16, h(posts[0], 0.9) - 0.32, z],
      [posts[0] - 0.16, h(posts[0] - 0.16, 0.92), z],
      [bend, H + 1.02, z],
      [x1 + 0.05, H + 1.02, z],
      [x1 + 0.05, H + 0.72, z],
      [x1 - 0.06, H + 0.72, z],
    ];
    k.put(
      k.shape(`pasamanos${s}`, () => F.sweep(top, 0.0424, 0.09, 20)),
      "inox",
      [0, 0, 0],
      m(2.4),
    );
    for (const d of [0.25, 0.47, 0.69])
      k.put(
        k.shape(`varilla${s}${d}`, () =>
          F.sweep(
            [
              [posts[0], h(posts[0], d), z],
              [bend, H + d + 0.1, z],
              [x1 - 0.06, H + d + 0.1, z],
            ],
            0.014,
            0.05,
            10,
          ),
        ),
        "inox",
        [0, 0, 0],
        m(2.5),
      );
    k.block(
      "inox",
      [(xl + x1) / 2, H + 0.055, s * (W + 0.066)],
      [L, 0.1, 0.004],
      m(2.5),
      undefined,
      0.001,
    );
  }
  // Frente del rellano
  for (const d of [0.35, 0.57, 0.79, 1.02])
    k.beam(
      d > 1 ? "tuboF" : "varF",
      () => F.section.pipe(d > 1 ? 0.0424 : 0.014),
      "inox",
      [x1 - 0.06 + (d > 1 ? 0.11 : 0), H + d, -W - 0.1],
      [x1 - 0.06 + (d > 1 ? 0.11 : 0), H + d, W + 0.1],
      { at: 2.55, dur: 0.4, from: [0.6, 0, 0], boom: [0.9, 0.5, 0] },
      [0, 1, 0],
      0,
      10,
    );
  return k.finish({
    view: { from: [-3.9, 3.25, 6.3], to: [0.2, 1.52, 0] },
    ground: -0.18,
    shots: { 1: { from: [-3.6, 2.9, 4.2], to: [-0.25, 1.2, 0] } },
    tips: [
      { at: [-0.7, y(-0.7), W + 0.08], step: 0 },
      { at: [nose(4)[0] + 0.02, nose(4)[1] + 0.01, 0.1], step: 1 },
      { at: [nose(8)[0], nose(8)[1] + 0.93, W + 0.1], step: 2 },
    ],
  });
}
