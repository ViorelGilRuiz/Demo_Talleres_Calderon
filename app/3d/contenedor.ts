import * as F from "./perfiles";
import { kit, range, spread, type Move, type V } from "./kit";
import type { Lab } from "./materiales";

export function contenedor(lab: Lab) {
  const k = kit(lab);
  const L = 5.4,
    W = 2.3,
    H = 1.5,
    y0 = 0.4,
    X = L / 2,
    Z = W / 2,
    top = y0 + H;
  const sq =
    (a: number, b: number, t = 0.005) =>
    () =>
      F.section.tube(a, b, t);
  // Bastidor: dos largueros en doble T y traviesas en U
  for (const s of [-1, 1])
    k.beam(
      "larguero",
      () => F.section.I(0.18, 0.09, 0.0075, 0.0115, 0.01),
      "navy",
      [-X - 0.02, 0.215, s * 0.53],
      [X + 0.12, 0.215, s * 0.53],
      { at: 0.02, dur: 0.5, from: [-1.6, 0, 0], boom: [0, -0.02, 0] },
    );
  spread(-X + 0.12, X - 0.12, 12).forEach((x, i) => {
    const m: Move = {
      at: 0.3 + i * 0.03,
      dur: 0.38,
      over: [0, 0.8, 0],
      boom: [0, 0.22, 0],
    };
    k.beam(
      "traviesa",
      () => F.section.U(0.08, 0.045, 0.006, 0.008),
      "navy",
      [x, 0.345, Z - 0.02],
      [x, 0.345, -Z + 0.02],
      m,
    );
    for (const s of [-1, 1])
      k.weld(
        [x, 0.305, s * 0.53 - 0.045],
        [x, 0.305, s * 0.53 + 0.045],
        [-1, 0, 0],
        [0, 1, 0],
        0.008,
        { ...m, at: 0.75, dur: 0.15 },
        "navy",
      );
  });
  // Caja de chapa
  k.block(
    "blue",
    [0, y0 - 0.0125, 0],
    [L, 0.006, W],
    { at: 1, dur: 0.45, over: [0, 1.1, 0], boom: [0, 0.5, 0] },
    undefined,
    0.001,
  );
  for (const s of [-1, 1]) {
    k.block(
      "blue",
      [0, y0 + H / 2, s * Z],
      [L, H, 0.005],
      { at: 1.2, dur: 0.5, from: [0, 0, s * 1.4], boom: [0, 0.7, s * 0.9] },
      undefined,
      0.001,
    );
    k.weld(
      [-X, y0 - 0.009, s * (Z - 0.003)],
      [X, y0 - 0.009, s * (Z - 0.003)],
      [0, 0, -s],
      [0, 1, 0],
      0.009,
      { at: 1.72, dur: 0.2, boom: [0, 0.7, s * 0.9] },
      "blue",
    );
  }
  k.block(
    "blue",
    [X, y0 + H / 2, 0],
    [0.005, H, W],
    { at: 1.4, dur: 0.45, from: [1.4, 0, 0], boom: [1, 0.7, 0] },
    undefined,
    0.001,
  );
  // Marcos y nervios plegados en omega
  const omega = () =>
    F.ribbon(
      [
        [-0.085, 0],
        [-0.055, 0],
        [-0.035, 0.065],
        [0.035, 0.065],
        [0.055, 0],
        [0.085, 0],
      ],
      0.004,
    );
  for (const s of [-1, 1]) {
    const side = (at: number, extra: V = [0, 0, 0]): Move => ({
      at,
      dur: 0.42,
      from: [0, 0, s * 0.9],
      over: extra,
      boom: [0, 0.7, s * 1.35],
    });
    spread(-X + 0.42, X - 0.42, 9).forEach((x, i) =>
      k.beam(
        "omega",
        omega,
        "blue",
        [x, y0 + 0.05, s * (Z + 0.004)],
        [x, top - 0.09, s * (Z + 0.004)],
        side(2 + i * 0.045),
        [0, 0, s],
      ),
    );
    k.beam(
      "sup",
      sq(0.1, 0.1),
      "blue",
      [-X - 0.03, top - 0.04, s * (Z + 0.035)],
      [X + 0.03, top - 0.04, s * (Z + 0.035)],
      { at: 2.42, dur: 0.4, over: [0, 0.7, 0], boom: [0, 1.1, s * 0.9] },
      [0, 1, 0],
      0.001,
      5,
    );
    k.beam(
      "inf",
      sq(0.07, 0.1),
      "blue",
      [-X, y0, s * (Z + 0.035)],
      [X, y0, s * (Z + 0.035)],
      side(2.05),
    );
    for (const x of [-X - 0.02, X + 0.02])
      k.beam(
        "esq",
        sq(0.09, 0.09),
        "blue",
        [x, y0 - 0.05, s * (Z + 0.02)],
        [x, top - 0.09, s * (Z + 0.02)],
        side(2.1),
      );
    // Ganchos para la red
    spread(-X + 0.62, X - 0.62, 8).forEach((x, i) =>
      k.put(
        k.shape(`red${s}`, () =>
          F.sweep(
            [
              [-0.05, 0, 0],
              [-0.05, -0.02, s * 0.045],
              [0.03, -0.02, s * 0.045],
              [0.03, 0.035, s * 0.045],
            ],
            0.012,
            0.012,
            8,
          ),
        ),
        "zinc",
        [x, top - 0.05, s * (Z + 0.082)],
        side(2.55 + i * 0.01),
      ),
    );
  }
  for (const [x, y] of [
    [X + 0.03, top - 0.04],
    [-X - 0.03, y0],
  ])
    k.beam("travF", sq(0.1, 0.1), "blue", [x, y, -Z - 0.02], [x, y, Z + 0.02], {
      at: 2.42,
      dur: 0.4,
      over: [0, 0.7, 0],
      boom: [x > 0 ? 1.3 : -0.4, y > 1 ? 1.1 : 0, 0],
    });
  for (const z of [-0.78, 0.78])
    k.beam(
      "omega",
      omega,
      "blue",
      [X + 0.003, y0 + 0.05, z],
      [X + 0.003, top - 0.09, z],
      { at: 2.3, dur: 0.4, from: [0.9, 0, 0], boom: [1.35, 0.7, 0] },
      [1, 0, 0],
    );

  // Puertas traseras con bisagras y cierre
  for (const s of [-1, 1]) {
    const door: Move = {
      at: 2.5,
      dur: 0.45,
      from: [-1.1, 0, 0],
      boom: [-1.0, 0.2, 0],
    };
    const zc = s * (Z / 2 - 0.004),
      w = Z - 0.06,
      x = -X - 0.035;
    k.block(
      "blue",
      [x + 0.02, y0 + H / 2 + 0.02, zc],
      [0.005, H - 0.12, w],
      door,
      undefined,
      0.001,
    );
    for (const y of [y0 + 0.1, y0 + H * 0.36, y0 + H * 0.66, top - 0.06])
      k.beam(
        "hojaH",
        sq(0.05, 0.06, 0.004),
        "blue",
        [x, y, zc - w / 2],
        [x, y, zc + w / 2],
        door,
      );
    for (const e of [-1, 1])
      k.beam(
        "hojaV",
        sq(0.05, 0.05, 0.004),
        "blue",
        [x, y0 + 0.07, zc + e * (w / 2 - 0.025)],
        [x, top - 0.03, zc + e * (w / 2 - 0.025)],
        door,
      );
    for (const y of [y0 + 0.24, y0 + H * 0.52, top - 0.22]) {
      k.beam(
        "bisagra",
        () => F.section.pipe(0.042),
        "zinc",
        [x - 0.035, y - 0.07, s * (Z + 0.01)],
        [x - 0.035, y + 0.07, s * (Z + 0.01)],
        door,
        [1, 0, 0],
        0.002,
        10,
      );
      k.block("navy", [x - 0.03, y, s * (Z - 0.05)], [0.012, 0.07, 0.13], door);
    }
    // Falleba: barra, guías, levas y maneta
    const zb = s * 0.12;
    k.beam(
      "barra",
      () => F.section.pipe(0.034),
      "zinc",
      [x - 0.06, y0 - 0.02, zb],
      [x - 0.06, top - 0.02, zb],
      door,
      [1, 0, 0],
      0,
      10,
    );
    for (const y of [y0 + 0.12, y0 + H * 0.36, y0 + H * 0.66, top - 0.08])
      k.block("navy", [x - 0.05, y, zb], [0.055, 0.045, 0.08], door);
    for (const y of [y0, top - 0.035])
      k.block("zinc", [x - 0.03, y, zb], [0.08, 0.03, 0.06], door);
    k.put(
      k.shape(`maneta${s}`, () =>
        F.sweep(
          [
            [0, 0, 0],
            [-0.03, 0, s * 0.05],
            [-0.03, 0, s * 0.42],
          ],
          0.022,
          0.03,
          10,
        ),
      ),
      "zinc",
      [x - 0.07, y0 + H * 0.5, zb],
      door,
    );
  }
  // Gancho: dos tornapuntas que nacen en los largueros y una barra maciza
  const hook: Move = {
    at: 3,
    dur: 0.5,
    from: [1.3, 0, 0],
    over: [0, 0.2, 0],
    boom: [2.0, 0.3, 0],
  };
  const hx = X + 0.2,
    hy = 1.44;
  for (const s of [-1, 1]) {
    k.beam(
      "tornapunta",
      sq(0.1, 0.1, 0.008),
      "navy",
      [X + 0.14, 0.2, s * 0.53],
      [hx, hy - 0.04, s * 0.26],
      hook,
      [1, 0, 0],
      0.001,
      5,
    );
    k.put(
      k.shape("oreja", () =>
        F.cut(
          [
            [-0.1, -0.2, 0.02],
            [0.085, -0.2, 0.02],
            [0.085, 0.06, 0.06],
            [-0.1, 0.06, 0.02],
          ],
          0.025,
          [[0.02, 0, 0.05]],
        ),
      ),
      "navy",
      [hx, hy, s * 0.205],
      hook,
    );
    k.block(
      "navy",
      [X + 0.11, hy - 0.09, s * 0.205],
      [0.16, 0.12, 0.025],
      hook,
    );
    k.block("navy", [X + 0.085, 0.215, s * 0.53], [0.02, 0.24, 0.2], hook);
  }
  k.beam(
    "barraG",
    () => F.section.pipe(0.05),
    "bright",
    [hx + 0.02, hy, -0.245],
    [hx + 0.02, hy, 0.245],
    hook,
    [0, 1, 0],
    0.003,
    14,
  );
  k.block("navy", [X + 0.05, hy - 0.09, 0], [0.03, 0.16, 0.6], hook);
  // Rodillos de acero con su soporte y su eje
  for (const x of [-X + 0.16, X - 0.3])
    for (const s of [-1, 1]) {
      const m: Move = {
          at: 3.35,
          dur: 0.45,
          from: [0, 0, s * 0.9],
          boom: [0, 0, s * 1.0],
        },
        z = s * 0.78;
      k.put(
        k.shape("rodillo", () =>
          F.lathe(
            [
              [0, -0.09],
              [0.03, -0.09],
              [0.035, -0.075],
              [0.085, -0.075],
              [0.1, -0.06],
              [0.1, 0.06],
              [0.085, 0.075],
              [0.035, 0.075],
              [0.03, 0.09],
              [0, 0.09],
            ],
            40,
          ),
        ),
        "raw",
        [x, 0.1, z],
        m,
      );
      for (const e of [-1, 1])
        k.put(
          k.shape("soporte", () =>
            F.cut(
              [
                [-0.045, -0.045, 0.04],
                [0.045, -0.045, 0.04],
                [0.09, 0.205],
                [-0.09, 0.205],
              ],
              0.014,
              [[0, 0, 0.034]],
            ),
          ),
          "navy",
          [x, 0.1, z + e * 0.105],
          m,
        );
      k.beam(
        "eje",
        () => F.section.pipe(0.032),
        "zinc",
        [x, 0.1, z - 0.135],
        [x, 0.1, z + 0.135],
        m,
        [0, 1, 0],
        0.002,
        10,
      );
      k.block("navy", [x, 0.302, z], [0.2, 0.014, 0.26], m);
    }
  // Escalerilla lateral
  for (const i of range(4))
    k.put(
      k.shape("pate", () =>
        F.sweep(
          [
            [-0.15, 0, 0],
            [-0.15, 0, 0.09],
            [0.15, 0, 0.09],
            [0.15, 0, 0],
          ],
          0.022,
          0.02,
          10,
        ),
      ),
      "zinc",
      [X - 0.7 + 0.0, y0 + 0.22 + i * 0.3, Z + 0.005],
      {
        at: 3.45 + i * 0.03,
        dur: 0.35,
        from: [0, 0, 0.6],
        boom: [0, 0.7, 1.9],
      },
    );
  return k.finish({
    view: { from: [6.4, 3.7, 6.6], to: [0.12, 0.9, 0] },
    shots: {
      0: { from: [5.6, 3.6, 6], to: [0, 0.25, 0] },
      3: { from: [7.1, 2.5, 4.6], to: [0.7, 0.85, 0.1] },
    },
    ground: 0,
    tips: [
      { at: [X + 0.12, 0.24, 0.6], step: 0 },
      { at: [0.0, y0 + 0.75, Z + 0.08], step: 2 },
      { at: [hx + 0.02, hy, 0], step: 3 },
      { at: [X - 0.3, 0.1, 0.9], step: 3 },
    ],
  });
}
