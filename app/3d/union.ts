import * as F from "./perfiles";
import { kit, type Move, type V } from "./kit";
import type { Lab } from "./materiales";

export function union(lab: Lab) {
  const k = kit(lab);
  // Pilar HEB 300 con rigidizadores soldados en taller
  const col: Move = { at: 0, dur: 0.45, over: [0, 1.1, 0] };
  k.beam(
    "heb300",
    () => F.section.I(0.3, 0.3, 0.011, 0.019, 0.027),
    "blue",
    [0, -0.86, 0],
    [0, 0.82, 0],
    col,
    [1, 0, 0],
    0.0015,
    8,
  );
  for (const y of [0.174, -0.335])
    for (const s of [-1, 1]) {
      const m: Move = {
        at: 0.42,
        dur: 0.35,
        from: [0, 0, s * 0.4],
        boom: [0, 0, s * 0.22],
      };
      k.put(
        k.shape("rig", () =>
          F.cut(
            [
              [-0.131, 0.028],
              [-0.103, 0],
              [0.103, 0],
              [0.131, 0.028],
              [0.131, 0.136],
              [-0.131, 0.136],
            ],
            0.014,
          ),
        ),
        "blue",
        [0, y, s * 0.006],
        m,
        s > 0 ? [Math.PI / 2, 0, 0] : [-Math.PI / 2, 0, 0],
      );
      const w: Move = { at: 0.72, dur: 0.2, boom: m.boom };
      for (const v of [-1, 1] as const) {
        k.weld(
          [-0.1, y + v * 0.007, s * 0.006],
          [0.1, y + v * 0.007, s * 0.006],
          [0, 0, s],
          [0, v, 0],
          0.008,
          w,
          "blue",
        );
        for (const x of [-1, 1])
          k.weld(
            [x * 0.131, y + v * 0.007, s * 0.036],
            [x * 0.131, y + v * 0.007, s * 0.14],
            [-x, 0, 0],
            [0, v, 0],
            0.008,
            w,
            "blue",
          );
      }
    }
  // Viga IPE 360 con su placa y la cartela inferior
  const b: V = [0.42, 0, 0],
    m: Move = {
      at: 1,
      dur: 0.8,
      from: [1.1, 0, 0],
      over: [0.12, 0.05, 0],
      boom: b,
    };
  const x0 = 0.17,
    rows = [0.222, 0.115, -0.1, -0.262],
    zs = [-0.05, 0.05];
  k.put(
    k.shape("placa", () =>
      F.plate(0.2, 0.66, 0.02, {
        r: 0.004,
        holes: rows.flatMap((y) => zs.map((z): F.Hole => [z, y + 0.06, 0.022])),
      }),
    ),
    "grey",
    [x0 - 0.01, -0.06, 0],
    m,
    [0, Math.PI / 2, 0],
  );
  k.beam(
    "ipe360",
    () => F.section.I(0.36, 0.17, 0.008, 0.0127, 0.018),
    "grey",
    [x0, 0, 0],
    [x0 + 1.45, 0, 0],
    m,
    [0, 1, 0],
    0.0012,
    8,
  );
  k.put(
    k.shape("alma", () =>
      F.cut(
        [
          [0, -0.18],
          [0, -0.335],
          [0.4, -0.18],
        ],
        0.008,
      ),
    ),
    "grey",
    [x0, 0, 0],
    m,
  );
  k.beam(
    "ala",
    () => F.section.bar(0.17, 0.0127),
    "grey",
    [x0 + 0.001, -0.341, 0],
    [x0 + 0.415, -0.186, 0],
    m,
  );
  k.put(
    k.shape("rigv", () => F.plate(0.078, 0.33, 0.01, { r: 0.012 })),
    "grey",
    [x0 + 0.41, 0, 0.0445],
    m,
    [0, Math.PI / 2, 0],
  );
  k.put(
    k.shape("rigv", () => F.plate(0.078, 0.33, 0.01, { r: 0.012 })),
    "grey",
    [x0 + 0.41, 0, -0.0445],
    m,
    [0, Math.PI / 2, 0],
  );
  for (const s of [-1, 1]) {
    k.weld(
      [x0, -0.145, s * 0.004],
      [x0, 0.145, s * 0.004],
      [1, 0, 0],
      [0, 0, s],
      0.008,
      m,
      "grey",
    );
    k.weld(
      [x0, -0.32, s * 0.004],
      [x0, -0.2, s * 0.004],
      [1, 0, 0],
      [0, 0, s],
      0.007,
      m,
      "grey",
    );
    k.weld(
      [x0 + 0.02, -0.18, s * 0.004],
      [x0 + 0.36, -0.18, s * 0.004],
      [0, -1, 0],
      [0, 0, s],
      0.006,
      m,
      "grey",
    );
    k.weld(
      [x0, 0.167, s * 0.03],
      [x0, 0.167, s * 0.082],
      [1, 0, 0],
      [0, -1, 0],
      0.008,
      m,
      "grey",
    );
  }
  k.weld(
    [x0, 0.18, -0.083],
    [x0, 0.18, 0.083],
    [1, 0, 0],
    [0, 1, 0],
    0.01,
    m,
    "grey",
  );
  k.weld(
    [x0, -0.349, -0.083],
    [x0, -0.349, 0.083],
    [1, 0, 0],
    [0, -1, 0],
    0.01,
    m,
    "grey",
  );
  // Tornillería: primero entran los tornillos y después se aprietan las tuercas
  rows.forEach((y, i) =>
    zs.forEach((z, j) =>
      k.bolted(
        0.02,
        0.039,
        [x0, y, z],
        [1, 0, 0],
        { at: 2 + i * 0.12 + j * 0.05, dur: 0.42, boom: b },
        true,
        3 + i * 0.1 + j * 0.05,
      ),
    ),
  );
  return k.finish({
    view: { from: [2.15, 1.12, 2.5], to: [0.42, -0.06, 0] },
    shots: {
      2: { from: [1.35, 0.62, 1.35], to: [0.2, -0.04, 0] },
      3: { from: [-0.95, 0.5, 1.45], to: [0.12, -0.03, 0] },
    },
    ground: -0.86,
    tips: [
      { at: [0.06, 0.18, 0.13], step: 0 },
      { at: [0.02, 0.62, 0.15], step: 0 },
      { at: [x0, -0.34, 0.1], step: 1 },
      { at: [x0 + 0.22, -0.27, 0.05], step: 1 },
      { at: [x0 + 0.02, 0.115, 0.06], step: 2 },
    ],
  });
}
