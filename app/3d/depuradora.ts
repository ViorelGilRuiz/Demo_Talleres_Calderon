import * as T from "three";
import * as F from "./perfiles";
import { kit, range, spread, type Move, type V } from "./kit";
import type { Lab } from "./materiales";

export function depuradora(lab: Lab) {
  const k = kit(lab);
  const R = 4.1,
    t = 0.26,
    H = 2.1,
    r = R - t,
    level = 1.62;
  // Depósito de hormigón, con su zapata y las marcas del encofrado
  k.mesh(
    F.lathe(
      [
        [R + 0.35, -0.2],
        [R + 0.35, 0.06],
        [R + 0.33, 0.08],
        [R, 0.08],
        [R, H - 0.02],
        [R - 0.02, H],
        [r + 0.02, H],
        [r, H - 0.02],
        [r, 0.15],
        [0, 0.15],
      ],
      128,
    ),
    "concrete",
    40,
  ).rotation.x = -Math.PI / 2;
  for (const i of range(16)) {
    const a = (i / 16) * Math.PI * 2 + 0.1;
    k.block(
      "grout",
      [Math.cos(a) * (R + 0.0005), H / 2 + 0.03, Math.sin(a) * (R + 0.0005)],
      [0.003, H - 0.14, 0.012],
      undefined,
      [0, -a, 0],
      0,
    );
    for (const y of [0.55, 1.5])
      k.put(
        k.shape("cono", () => F.extrude(F.section.pipe(0.05), 0.004)),
        "grout",
        [Math.cos(a + 0.1) * (R - 0.0005), y, Math.sin(a + 0.1) * (R - 0.0005)],
        undefined,
        [0, Math.PI / 2 - a - 0.1, 0],
      );
  }
  const water = k.mesh(new T.CircleGeometry(r - 0.005, 96), "water", 0);
  water.rotation.x = -Math.PI / 2;
  water.position.y = level;
  water.castShadow = false;
  const uv = water.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, uv.getX(i) * 8, uv.getY(i) * 8);
  // Canal perimetral con vertedero dentado
  const ring = (profile: [number, number][], mat: "inox", m: Move) =>
    k.put(
      k.shape(`aro${profile}`, () => F.lathe(profile, 128)),
      mat,
      [0, 0, 0],
      m,
      [-Math.PI / 2, 0, 0],
    );
  const canal: Move = {
    at: 0.35,
    dur: 0.5,
    over: [0, 1.4, 0],
    boom: [0, 1.0, 0],
  };
  ring(
    [
      [r - 0.004, level + 0.14],
      [r - 0.004, level - 0.18],
      [r - 0.3, level - 0.18],
      [r - 0.3, level - 0.01],
      [r - 0.304, level - 0.01],
      [r - 0.304, level - 0.184],
      [r, level - 0.184],
      [r, level + 0.14],
    ],
    "inox",
    canal,
  );
  const teeth = 160,
    pos: number[] = [];
  range(teeth).forEach((i) => {
    const p = (f: number, y: number, q: number): V => {
      const a = ((i + f) / teeth) * Math.PI * 2;
      return [Math.cos(a) * q, y, Math.sin(a) * q];
    };
    for (const q of [r - 0.305, r - 0.309]) {
      const lo = level - 0.06,
        hi = level + 0.055,
        v = level + 0.005;
      const quad = (a: V, b: V, c: V, d: V) =>
        q < r - 0.306
          ? pos.push(...a, ...b, ...c, ...a, ...c, ...d)
          : pos.push(...a, ...c, ...b, ...a, ...d, ...c);
      quad(p(0, lo, q), p(0, hi, q), p(0.25, hi, q), p(0.25, lo, q));
      quad(p(0.25, lo, q), p(0.25, hi, q), p(0.5, v, q), p(0.5, lo, q));
      quad(p(0.5, lo, q), p(0.5, v, q), p(0.75, hi, q), p(0.75, lo, q));
      quad(p(0.75, lo, q), p(0.75, hi, q), p(1, hi, q), p(1, lo, q));
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute(
    "uv",
    new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2),
  );
  g.computeVertexNormals();
  k.put(
    k.shape("vertedero", () => g),
    "inox",
    [0, 0, 0],
    canal,
  );

  // Pilar central y pasarela
  k.put(
    k.shape("pilar", () =>
      F.lathe(
        [
          [0, 0],
          [0.32, 0],
          [0.32, H + 0.01],
          [0.3, H + 0.03],
          [0, H + 0.03],
        ],
        48,
      ),
    ),
    "concrete",
    [0, 0, 0],
    undefined,
    [-Math.PI / 2, 0, 0],
  );
  const y = H + 0.12,
    end = R + 0.12,
    w = 0.46;
  const bridge: Move = {
    at: 1,
    dur: 0.6,
    over: [0, 1.8, 0],
    from: [1.6, 0, 0],
    boom: [0, 1.6, 0],
  };
  for (const s of [-1, 1]) {
    k.beam(
      "upn",
      () => F.section.U(0.18, 0.07, 0.007, 0.01),
      "inox",
      s > 0 ? [end, y, s * w] : [-0.42, y, s * w],
      s > 0 ? [-0.42, y, s * w] : [end, y, s * w],
      bridge,
    );
    k.block(
      "inox",
      [R - t / 2, H + 0.015, s * (w + 0.035)],
      [0.2, 0.03, 0.16],
      bridge,
      undefined,
      0.003,
    );
    for (const e of [-0.06, 0.06])
      k.put(
        k.shape("m16", () => F.bolt(0.016, 0.08)),
        "zinc",
        [R - t / 2 + e, H + 0.032, s * (w + 0.093)],
        { at: 1.55, dur: 0.3, over: [0, 0.4, 0], turns: 3, boom: [0, 1.9, 0] },
        [-Math.PI / 2, 0, 0],
      );
  }
  for (const x of spread(-0.4, end - 0.03, 7))
    k.beam(
      "trav",
      () => F.section.tube(0.06, 0.06, 0.003),
      "inox",
      [x, y - 0.02, -w + 0.008],
      [x, y - 0.02, w - 0.008],
      bridge,
    );
  range(4).forEach((i) => {
    const l = (end + 0.42) / 4;
    k.put(
      k.shape("tramex", () => F.grating(l - 0.008, w * 2 + 0.12)),
      "galv",
      [-0.42 + l * (i + 0.5), y + 0.121, 0],
      { at: 1.35 + i * 0.05, dur: 0.4, over: [0, 0.9, 0], boom: [0, 2.0, 0] },
    );
  });
  // Grupo motorreductor y campana central
  const gear: Move = {
    at: 1.5,
    dur: 0.45,
    over: [0, 1.1, 0],
    boom: [0, 2.7, 0],
  };
  const Y = y + 0.122;
  k.block(
    "inox",
    [0, Y + 0.008, 0],
    [0.62, 0.016, 0.62],
    gear,
    undefined,
    0.01,
  );
  k.put(
    k.shape("reductor", () =>
      F.lathe(
        [
          [0, 0],
          [0.21, 0],
          [0.21, 0.03],
          [0.16, 0.045],
          [0.16, 0.17],
          [0.19, 0.185],
          [0.19, 0.215],
          [0.12, 0.23],
          [0.11, 0.3],
          [0.14, 0.31],
          [0.14, 0.33],
          [0, 0.33],
        ],
        48,
      ),
    ),
    "blue",
    [0, Y + 0.016, 0],
    gear,
    [-Math.PI / 2, 0, 0],
  );
  k.put(
    k.shape("motor", () =>
      F.lathe(
        [
          [0, 0],
          [0.1, 0],
          [0.1, 0.24],
          [0.115, 0.245],
          [0.115, 0.3],
          [0.08, 0.325],
          [0, 0.325],
        ],
        40,
      ),
    ),
    "blue",
    [0, Y + 0.345, 0],
    gear,
    [-Math.PI / 2, 0, 0],
  );
  for (const i of range(24)) {
    const a = (i / 24) * Math.PI * 2;
    k.block(
      "blue",
      [Math.cos(a) * 0.108, Y + 0.465, Math.sin(a) * 0.108],
      [0.022, 0.21, 0.004],
      gear,
      [0, -a, 0],
      0.001,
    );
  }
  k.block(
    "blue",
    [0.13, Y + 0.45, 0],
    [0.09, 0.1, 0.12],
    gear,
    undefined,
    0.012,
  );
  for (const i of range(8)) {
    const a = (i / 8) * Math.PI * 2;
    k.put(
      k.shape("m12", () => F.bolt(0.012, 0.03)),
      "zinc",
      [Math.cos(a) * 0.187, Y + 0.048, Math.sin(a) * 0.187],
      gear,
      [-Math.PI / 2, 0, 0],
    );
  }
  ring(
    [
      [0.85, level + 0.2],
      [0.85, 0.9],
      [0.846, 0.9],
      [0.846, level + 0.2],
    ],
    "inox",
    { at: 0.45, dur: 0.5, over: [0, 1.4, 0], boom: [0, 0.8, 0] },
  );

  // Barandillas con rodapié
  const f = y + 0.1;
  for (const s of [-1, 1]) {
    const z = s * (w + 0.1),
      m = (at: number): Move => ({
        at,
        dur: 0.4,
        over: [0, 0.7, 0],
        from: [0, 0, s * 0.3],
        boom: [0, 2.3, s * 0.7],
      });
    spread(-0.34, end - 0.08, 6).forEach((x, i) => {
      k.beam(
        "poste",
        () => F.section.pipe(0.0424, 0.002),
        "inox",
        [x, y - 0.06, z],
        [x, f + 1.02, z],
        m(2 + i * 0.05),
        [1, 0, 0],
        0,
        10,
      );
      k.put(
        k.shape("pletina", () => F.plate(0.08, 0.14, 0.01, { r: 0.008 })),
        "inox",
        [x, y, s * (w + 0.076)],
        m(2 + i * 0.05),
      );
      for (const e of [-0.045, 0.045])
        k.put(
          k.shape("m10", () => F.bolt(0.01, 0.02)),
          "zinc",
          [x + e * 0.62, y + e, s * (w + 0.081)],
          { ...m(2.35), turns: 3 },
          s > 0 ? [0, 0, 0] : [0, Math.PI, 0],
        );
    });
    k.put(
      k.shape("pasamanos", () =>
        F.sweep(
          [
            [end - 0.08, 0.5, 0],
            [end + 0.06, 0.5, 0],
            [end + 0.06, 1.04, 0],
            [-0.5, 1.04, 0],
            [-0.5, 0.5, 0],
            [-0.34, 0.5, 0],
          ],
          0.0424,
          0.08,
          18,
        ),
      ),
      "inox",
      [0, f, z],
      m(2.4),
    );
    k.beam(
      "medio",
      () => F.section.pipe(0.0337),
      "inox",
      [-0.34, f + 0.5, z],
      [end - 0.08, f + 0.5, z],
      m(2.45),
      [0, 1, 0],
      0,
      10,
    );
    k.block(
      "inox",
      [(end - 0.42) / 2, f + 0.075, s * (w + 0.075)],
      [end + 0.42, 0.13, 0.004],
      m(2.5),
      undefined,
      0.001,
    );
  }
  k.beam(
    "medio",
    () => F.section.pipe(0.0337),
    "inox",
    [-0.5, f + 1.04, -w - 0.1],
    [-0.5, f + 1.04, w + 0.1],
    { at: 2.55, dur: 0.35, over: [0, 0.6, 0], boom: [0, 2.3, 0] },
    [0, 1, 0],
    0,
    10,
  );
  // Escala de acceso
  const lad: Move = {
    at: 2.5,
    dur: 0.45,
    from: [1.3, 0, 0],
    boom: [1.2, 1, 0],
  };
  for (const s of [-1, 1])
    k.beam(
      "larg",
      () => F.section.pipe(0.0424),
      "inox",
      [end + 0.22, 0.02, s * 0.24],
      [end + 0.22, f + 1.0, s * 0.24],
      lad,
      [1, 0, 0],
      0.002,
      10,
    );
  range(8).forEach((i) =>
    k.beam(
      "pate",
      () => F.section.pipe(0.026),
      "inox",
      [end + 0.22, 0.32 + i * 0.27, -0.24],
      [end + 0.22, 0.32 + i * 0.27, 0.24],
      lad,
      [0, 1, 0],
      0,
      10,
    ),
  );
  for (const s of [-1, 1])
    for (const h of [0.6, 1.8])
      k.beam(
        "sep",
        () => F.section.pipe(0.026),
        "inox",
        [R - 0.005, h, s * 0.24],
        [end + 0.22, h, s * 0.24],
        lad,
        [0, 1, 0],
        0,
        10,
      );

  // Tuberías con codos, bridas, abrazaderas y una válvula
  const D = 0.2;
  [2.05, 2.5, 2.95].forEach((a, i) => {
    const m: Move = {
      at: 3 + i * 0.16,
      dur: 0.5,
      from: [-1.3, 0, 0],
      over: [0, 0.8, 0],
      boom: [-1.3, 0.6, 0],
    };
    const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), -a);
    // Coordenadas del tubo: X sale del depósito
    const at = (x: number, h: number, z = 0): V => {
      const v = new T.Vector3(x, h, z).applyQuaternion(q);
      return [v.x, v.y, v.z];
    };
    const turn = (mv: Move): Move => {
      const spin = (v?: V) =>
        v &&
        (new T.Vector3(-v[0], v[1], v[2]).applyQuaternion(q).toArray() as V);
      return { ...mv, from: spin(mv.from), boom: spin(mv.boom) };
    };
    const M = turn(m),
      out = R + 0.24,
      hi = H + 0.32;
    k.put(
      k.shape("tubo", () =>
        F.sweep(
          [
            [out, 0.03, 0],
            [out, hi, 0],
            [r - 0.52, hi, 0],
            [r - 0.52, 0.7, 0],
          ],
          D,
          0.26,
          32,
        ),
      ),
      "inox",
      [0, 0, 0],
      M,
      q,
    );
    const flange = (h: number) => {
      for (const s of [-1, 1])
        k.put(
          k.shape("brida", () =>
            F.extrude(
              (() => {
                const p = F.section.pipe(0.34, 0.069);
                for (const j of range(8)) {
                  const c = new T.Path();
                  c.absarc(
                    Math.cos(((j + 0.5) * Math.PI) / 4) * 0.138,
                    Math.sin(((j + 0.5) * Math.PI) / 4) * 0.138,
                    0.009,
                    0,
                    Math.PI * 2,
                    true,
                  );
                  p.holes.push(c);
                }
                return p;
              })(),
              0.02,
              0.002,
              24,
            ),
          ),
          "inox",
          at(out, h + s * 0.0115),
          M,
          q
            .clone()
            .multiply(
              new T.Quaternion().setFromAxisAngle(
                new T.Vector3(1, 0, 0),
                Math.PI / 2,
              ),
            ),
        );
      for (const j of range(8)) {
        const b = ((j + 0.5) * Math.PI) / 4;
        k.bolted(
          0.016,
          0.043,
          at(out + Math.cos(b) * 0.138, h + 0.0215, Math.sin(b) * 0.138),
          [0, 1, 0],
          { at: m.at + 0.42, dur: 0.28, boom: M.boom },
        );
      }
    };
    flange(1.55);
    if (i === 1) {
      flange(0.62);
      flange(1.02);
      k.put(
        k.shape("cuerpo", () =>
          F.lathe(
            [
              [0.1, -0.18],
              [0.125, -0.16],
              [0.15, -0.07],
              [0.15, 0.07],
              [0.125, 0.16],
              [0.1, 0.18],
            ],
            40,
          ),
        ),
        "blue",
        at(out, 0.82),
        M,
        [-Math.PI / 2, 0, 0],
      );
      const axis = q
        .clone()
        .multiply(
          new T.Quaternion().setFromAxisAngle(
            new T.Vector3(0, 1, 0),
            Math.PI / 2,
          ),
        );
      k.put(
        k.shape("bonete", () =>
          F.lathe(
            [
              [0.1, 0.1],
              [0.1, 0.17],
              [0.13, 0.17],
              [0.13, 0.2],
              [0.05, 0.22],
              [0.04, 0.34],
              [0.016, 0.34],
              [0.016, 0.46],
              [0, 0.46],
            ],
            32,
          ),
        ),
        "blue",
        at(out, 0.82),
        M,
        axis,
      );
      k.put(
        k.shape("volante", () => {
          const t0 = new T.TorusGeometry(0.13, 0.012, 12, 40).toNonIndexed(),
            bars = [0, 1, 2].map((j) => {
              const b = new T.CylinderGeometry(
                0.008,
                0.008,
                0.26,
                8,
              ).toNonIndexed();
              b.rotateZ((j * Math.PI) / 3);
              return b;
            });
          const all = F.merge([t0, ...bars]);
          all.translate(0, 0, 0.43);
          return all;
        }),
        "navy",
        at(out, 0.82),
        M,
        axis,
      );
    }
    for (const h of [0.36, 1.86]) {
      k.put(
        k.shape("abrazadera", () =>
          F.extrude(F.section.pipe(D + 0.016, 0.008), 0.04, 0.001, 24),
        ),
        "inox",
        at(out, h),
        M,
        q
          .clone()
          .multiply(
            new T.Quaternion().setFromAxisAngle(
              new T.Vector3(1, 0, 0),
              Math.PI / 2,
            ),
          ),
      );
      k.put(
        k.shape("escuadra", () => F.block(0.14, 0.05, 0.05, 0.004)),
        "inox",
        at(R + 0.07, h),
        M,
        q,
      );
      k.put(
        k.shape("placaP", () => F.block(0.01, 0.16, 0.16, 0.004)),
        "inox",
        at(R + 0.005, h),
        M,
        q,
      );
    }
  });
  return k.finish({
    view: { from: [-4.6, 7.2, 11.2], to: [0.05, 1.15, 0.1] },
    ground: -0.2,
    shots: {
      1: { from: [3, 6.6, 9.4], to: [0.7, 1.6, 0] },
      2: { from: [4.4, 5.6, 8.4], to: [1.2, 2, 0] },
      3: { from: [-6.6, 4.9, 8.6], to: [-1.8, 1.2, 2.4] },
    },
    tips: [
      { at: [0.5, level + 0.05, r - 0.3], step: 0 },
      { at: [2.4, f + 0.02, 0.3], step: 1 },
      {
        at: [Math.cos(2.5) * (R + 0.24), 1.55, Math.sin(2.5) * (R + 0.42)],
        step: 3,
      },
    ],
  });
}
