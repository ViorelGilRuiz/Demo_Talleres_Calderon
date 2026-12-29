import * as T from "three";
import * as F from "./perfiles";
import { ease, kit, lerp, range, spread, type Move, type V } from "./kit";
import type { Lab } from "./materiales";

/** Piezas del plano: contorno, taladros y posición en la chapa. */
type Piece = {
  at: [number, number];
  edge: F.P2[];
  round?: number;
  holes: F.Hole[];
};
const box = (w: number, h: number, r: number): F.P2[] => [
  [-w / 2, -h / 2, r],
  [w / 2, -h / 2, r],
  [w / 2, h / 2, r],
  [-w / 2, h / 2, r],
];
const pieces: Piece[] = [
  {
    at: [-0.78, 0.29],
    edge: box(0.5, 0.5, 0.06),
    holes: [
      [-0.18, -0.18, 0.05],
      [0.18, -0.18, 0.05],
      [0.18, 0.18, 0.05],
      [-0.18, 0.18, 0.05],
      [0, 0, 0.2],
    ],
  },
  {
    at: [-0.22, 0.29],
    edge: [],
    round: 0.5,
    holes: [
      ...range(8).map((i): F.Hole => [
        Math.cos((i * Math.PI) / 4) * 0.19,
        Math.sin((i * Math.PI) / 4) * 0.19,
        0.038,
      ]),
      [0, 0, 0.26],
    ],
  },
  {
    at: [0.42, 0.29],
    edge: [
      [-0.32, -0.25, 0.03],
      [0.32, -0.25, 0.05],
      [0.32, -0.13, 0.05],
      [-0.17, 0.25, 0.05],
      [-0.32, 0.25, 0.03],
    ],
    holes: [
      [-0.23, 0.13, 0.05],
      [-0.23, -0.16, 0.05],
      [0.2, -0.17, 0.05],
      [-0.09, -0.06, 0.12],
    ],
  },
  {
    at: [-0.52, -0.3],
    edge: [
      [-0.5, -0.2, 0.05],
      [0.5, -0.2, 0.05],
      [0.5, 0.02, 0.05],
      [0.26, 0.02, 0.05],
      [0.16, 0.2, 0.05],
      [-0.16, 0.2, 0.05],
      [-0.26, 0.02, 0.05],
      [-0.5, 0.02, 0.05],
    ],
    holes: [
      [-0.42, -0.09, 0.045],
      [0.42, -0.09, 0.045],
      [0, 0.03, 0.18],
      [-0.2, -0.11, 0.045],
      [0.2, -0.11, 0.045],
    ],
  },
  {
    at: [0.52, -0.3],
    edge: [
      [-0.42, -0.2, 0.1],
      [0.42, -0.2, 0.1],
      [0.42, 0.2, 0.1],
      [-0.42, 0.2, 0.1],
    ],
    holes: [
      [-0.31, -0.09, 0.05],
      [0.31, -0.09, 0.05],
      [0.31, 0.09, 0.05],
      [-0.31, 0.09, 0.05],
      [-0.1, 0, 0.15],
      [0.12, 0, 0.15],
    ],
  },
];

export function laser(lab: Lab) {
  const k = kit(lab);
  const t = 0.008,
    top = 0.86,
    LX = 1.22,
    LZ = 0.68;
  // Bancada: marco de tubo, patas regulables, rastreles dentados y bandeja
  for (const s of [-1, 1]) {
    k.beam(
      "viga",
      () => F.section.tube(0.14, 0.26, 0.008),
      "white",
      [-LX - 0.2, 0.68, s * (LZ + 0.12)],
      [LX + 0.2, 0.68, s * (LZ + 0.12)],
      undefined,
      [0, 1, 0],
      0.003,
      6,
    );
    k.beam(
      "cabeza",
      () => F.section.tube(0.12, 0.2, 0.008),
      "white",
      [s * (LX + 0.1), 0.66, -LZ - 0.06],
      [s * (LX + 0.1), 0.66, LZ + 0.06],
      undefined,
      [0, 1, 0],
      0.003,
      6,
    );
    // Guías lineales
    k.beam(
      "guia",
      () =>
        F.cutShape([
          [-0.017, 0],
          [0.017, 0],
          [0.017, 0.012],
          [0.011, 0.018],
          [0.017, 0.025],
          [0.017, 0.032],
          [-0.017, 0.032],
          [-0.017, 0.025],
          [-0.011, 0.018],
          [-0.017, 0.012],
        ]),
      "bright",
      [-LX - 0.16, 0.812, s * (LZ + 0.12)],
      [LX + 0.16, 0.812, s * (LZ + 0.12)],
    );
    for (const x of spread(-LX - 0.08, LX + 0.08, 14))
      k.put(
        k.shape("m6", () => F.extrude(F.section.pipe(0.012), 0.003, 0.0005, 8)),
        "tool",
        [x, 0.8445, s * (LZ + 0.12)],
        undefined,
        [Math.PI / 2, 0, 0],
      );
    for (const x of [-LX - 0.06, 0, LX + 0.06]) {
      k.beam(
        "pata",
        () => F.section.tube(0.12, 0.12, 0.006),
        "navy",
        [x, 0.05, s * (LZ + 0.12)],
        [x, 0.55, s * (LZ + 0.12)],
        undefined,
        [1, 0, 0],
        0.001,
        5,
      );
      k.put(
        k.shape("pie", () =>
          F.lathe(
            [
              [0, 0],
              [0.07, 0],
              [0.07, 0.012],
              [0.02, 0.025],
              [0.014, 0.025],
              [0.014, 0.06],
              [0, 0.06],
            ],
            28,
          ),
        ),
        "tool",
        [x, 0, s * (LZ + 0.12)],
        undefined,
        [-Math.PI / 2, 0, 0],
      );
    }
    k.block(
      "navy",
      [0, 0.4, s * (LZ + 0.12)],
      [LX * 2, 0.28, 0.008],
      undefined,
      undefined,
      0.002,
    );
  }
  const saw: F.P2[] = [
    [-LZ - 0.04, -0.09],
    [LZ + 0.04, -0.09],
  ];
  const n = 34;
  for (let i = n; i >= 0; i--) {
    const x = -LZ - 0.04 + (i * (LZ + 0.04) * 2) / n;
    saw.push([x, 0]);
    if (i) saw.push([x - (LZ + 0.04) / n, -0.03]);
  }
  for (const x of spread(-LX + 0.03, LX - 0.03, 25))
    k.put(
      k.shape("rastrel", () => F.cut(saw, 0.004, [], 0)),
      "raw",
      [x, top, 0],
      undefined,
      [0, Math.PI / 2, 0],
    );
  k.block(
    "raw",
    [0, 0.5, 0],
    [LX * 2, 0.01, LZ * 2 + 0.06],
    undefined,
    undefined,
    0,
  );

  // Chapa: entera hasta que termina el corte y después separada en piezas
  const W = 2.3,
    D = 1.24;
  const outline = (p: Piece) => {
    const s = new T.Shape();
    if (p.round) s.absarc(0, 0, p.round / 2, 0, Math.PI * 2, false);
    else F.poly(p.edge, s);
    return s;
  };
  const circle = ([x, y, d]: F.Hole) => {
    const c = new T.Shape();
    c.absarc(x, y, d / 2, 0, Math.PI * 2, false);
    return c;
  };
  const shift = (s: T.Path, [x, y]: [number, number]) =>
    s.getPoints(18).map((q) => new T.Vector2(q.x + x, q.y + y));
  const lay = (m: T.Mesh, p: [number, number] = [0, 0]) => {
    m.rotation.x = -Math.PI / 2;
    m.position.set(p[0], top + t / 2, -p[1]);
    return m;
  };
  const whole = lay(k.mesh(F.plate(W, D, t), "sheet"));
  const frame = F.cutShape(box(W, D, 0));
  for (const p of pieces)
    frame.holes.push(new T.Path(shift(outline(p), p.at).reverse()));
  const skeleton = lay(k.mesh(F.extrude(frame, t, 0, 18), "sheet"));
  const parts = pieces.map((p) => {
    const s = outline(p);
    for (const h of p.holes)
      s.holes.push(new T.Path(circle(h).getPoints(20).reverse()));
    return lay(k.mesh(F.extrude(s, t, 0.0006, 18), "sheet"), p.at);
  });
  const slugs = pieces.flatMap((p) =>
    p.holes.map((h) => ({
      m: lay(
        k.mesh(F.extrude(F.section.pipe(h[2] - 0.004), t, 0.0004, 16), "sheet"),
        [p.at[0] + h[0], p.at[1] + h[1]],
      ),
      seed: h[0] * 7 + h[1] * 13,
    })),
  );

  // Recorrido: en cada pieza primero los taladros y al final el contorno
  type Pt = { x: number; y: number; on: boolean; d: number };
  const path: Pt[] = [];
  const go = (x: number, y: number, on: boolean) => {
    const l = path[path.length - 1];
    // En vacío la máquina se mueve más deprisa
    path.push({
      x,
      y,
      on,
      d: l ? l.d + Math.hypot(x - l.x, y - l.y) * (on ? 1 : 0.25) : 0,
    });
  };
  for (const p of pieces)
    for (const c of [...p.holes.map(circle), outline(p)]) {
      const q = c.getSpacedPoints(p.round || c.curves.length < 3 ? 64 : 150);
      q.forEach((v, i) => go(v.x + p.at[0], v.y + p.at[1], i > 0));
    }
  const total = path[path.length - 1].d;
  // Ranura del corte: una cinta fina que avanza con el cabezal
  const strip: number[] = [],
    stop: number[] = [0];
  const h = top + t + 0.0006,
    q = 0.0022;
  path.forEach((b, i) => {
    const a = path[i - 1];
    if (a && b.on) {
      const l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
        nx = (-(b.y - a.y) / l) * q,
        ny = ((b.x - a.x) / l) * q;
      const v = (p: Pt, s: number) => [p.x + nx * s, h, -(p.y + ny * s)];
      strip.push(
        ...v(a, -1),
        ...v(b, -1),
        ...v(b, 1),
        ...v(a, -1),
        ...v(b, 1),
        ...v(a, 1),
      );
    }
    if (i) stop.push(strip.length / 3);
  });
  const kerfGeo = new T.BufferGeometry();
  kerfGeo.setAttribute("position", new T.Float32BufferAttribute(strip, 3));
  const kerf = new T.Mesh(
    kerfGeo,
    new T.MeshBasicMaterial({ color: 0x15181b }),
  );
  const hot = new T.Mesh(
    kerfGeo.clone(),
    new T.MeshBasicMaterial({ color: 0xff7a1c }),
  );
  hot.position.y = 0.0004;
  // Chispas bajo la chapa y destello en la boquilla
  const sparkGeo = new T.BufferGeometry();
  sparkGeo.setAttribute(
    "position",
    new T.Float32BufferAttribute(new Float32Array(70 * 6), 3),
  );
  const sparks = new T.LineSegments(
    sparkGeo,
    new T.LineBasicMaterial({ color: 0xffa23a }),
  );
  sparks.frustumCulled = false;
  const glow = new T.Mesh(
    new T.SphereGeometry(0.006, 12, 8),
    new T.MeshBasicMaterial({ color: 0xfff2d8 }),
  );
  k.group.add(kerf, hot, sparks, glow);

  // Pórtico sobre patines y cabezal
  const cap = (boom: V): Move => ({ at: -1, boom });
  let head!: T.Group;
  const bridge = k.rig(() => {
    const up = cap([0, 0.5, 0]);
    for (const s of [-1, 1]) {
      const z = s * (LZ + 0.12);
      for (const x of [-0.11, 0.11])
        k.block(
          "tool",
          [x, 0.856, z],
          [0.09, 0.04, 0.075],
          up,
          undefined,
          0.005,
        );
      k.block("alu", [0, 0.886, z], [0.36, 0.022, 0.13], up, undefined, 0.004);
      k.put(
        k.shape("costado", () =>
          F.cut(
            [
              [-0.15, 0],
              [0.15, 0],
              [0.11, 0.24, 0.02],
              [-0.11, 0.24, 0.02],
            ],
            0.022,
          ),
        ),
        "navy",
        [0, 0.897, z],
        up,
      );
      for (const x of [-0.15, 0.15])
        k.put(
          k.shape("m8", () => F.bolt(0.01, 0.02)),
          "zinc",
          [x, 0.897, z + s * 0.045],
          up,
          [-Math.PI / 2, 0, 0],
        );
    }
    k.beam(
      "puente",
      () => F.section.tube(0.17, 0.2, 0.01),
      "white",
      [0, 1.24, -LZ - 0.2],
      [0, 1.24, LZ + 0.2],
      up,
      [0, 1, 0],
      0.003,
      6,
    );
    for (const y of [1.18, 1.3])
      k.beam(
        "guia2",
        () => F.section.bar(0.022, 0.018, 0.002),
        "bright",
        [0.095, y, -LZ - 0.14],
        [0.095, y, LZ + 0.14],
        up,
      );
    k.block(
      "tool",
      [-0.01, 1.352, 0],
      [0.09, 0.024, LZ * 2 + 0.36],
      up,
      undefined,
      0.003,
    );
    k.block(
      "tool",
      [0.088, 1.24, 0],
      [0.008, 0.024, LZ * 2 + 0.2],
      up,
      undefined,
      0.001,
    );
    k.put(
      k.shape("motorG", () =>
        F.lathe(
          [
            [0, 0],
            [0.045, 0],
            [0.045, 0.14],
            [0.035, 0.15],
            [0, 0.15],
          ],
          28,
        ),
      ),
      "tool",
      [0, 1.24, LZ + 0.2],
      up,
    );
    head = k.rig(() => {
      const u = cap([0.35, 0.55, 0]);
      k.block("alu", [0.125, 1.24, 0], [0.03, 0.2, 0.16], u, undefined, 0.004);
      k.block("blue", [0.2, 1.27, 0], [0.12, 0.3, 0.13], u, undefined, 0.014);
      k.block("tool", [0.2, 1.43, 0], [0.09, 0.02, 0.1], u, undefined, 0.004);
      k.put(
        k.shape("optica", () =>
          F.lathe(
            [
              [0, 0.055],
              [0.02, 0.055],
              [0.036, 0.09],
              [0.036, 0.15],
              [0.044, 0.155],
              [0.044, 0.2],
              [0.038, 0.205],
              [0.038, 0.26],
              [0, 0.26],
            ],
            40,
          ),
        ),
        "inox",
        [0.2, top + 0.03, 0],
        u,
        [-Math.PI / 2, 0, 0],
      );
      k.put(
        k.shape("boquilla", () =>
          F.lathe(
            [
              [0.0015, 0],
              [0.004, 0],
              [0.013, 0.022],
              [0.013, 0.03],
              [0.02, 0.03],
              [0.02, 0.055],
              [0, 0.055],
            ],
            32,
          ),
        ),
        "brass",
        [0.2, top + 0.03, 0],
        u,
        [-Math.PI / 2, 0, 0],
      );
      for (const [z, d] of [
        [0.03, 0.016],
        [-0.03, 0.012],
        [0, 0.02],
      ])
        k.put(
          k.shape(`tubo${z}`, () =>
            F.sweep(
              [
                [0.2, 1.44, z],
                [0.2, 1.6, z],
                [-0.01, 1.62, z * 0.7],
                [-0.01, 1.35, z * 0.7],
              ],
              d,
              0.09,
              12,
            ),
          ),
          "rubber",
          [0, 0, 0],
          u,
        );
    });
  });
  const parked = -LX - 0.02;
  const point = new T.Vector3();
  let last = -1;
  return k.finish({
    view: { from: [1.75, 2.35, 2.75], to: [0, 0.82, 0.02] },
    ground: 0,
    shots: {
      1: { from: [1.0, 1.75, 1.75], to: [-0.05, 0.88, -0.02] },
      2: { from: [1.55, 2.25, 2.4], to: [0, 0.95, 0] },
    },
    tips: [
      { at: [0.9, top + 0.005, 0.5], step: 0 },
      { at: [LX - 0.03, top, 0.6], step: 0 },
      { at: [-0.52, top + 0.2, 0.3], step: 2 },
    ],
    tick(p, boom, time) {
      const arrive = 1 - ease(p / 0.7);
      const u = Math.min(1, Math.max(0, p - 1)),
        d = u * total;
      let i = 1;
      while (i < path.length - 1 && path[i].d < d) i++;
      const a = path[i - 1],
        b = path[i],
        f = b.d > a.d ? Math.min(1, (d - a.d) / (b.d - a.d)) : 1;
      point.set(lerp(a.x, b.x, f), 0, -lerp(a.y, b.y, f));
      const working = p > 1 && p < 2,
        on = working && b.on;
      const inn = ease((p - 0.7) / 0.3),
        out = ease((p - 2) / 0.4),
        w = p < 1 ? inn : 1 - out;
      bridge.position.x = lerp(parked, point.x, w) - 0.2;
      head.position.z = point.z * w;
      const done = p >= 2;
      whole.visible = !done;
      skeleton.visible = done;
      whole.position.set(arrive * 0.55, top + t / 2 + arrive * 0.55, 0);
      const lift = ease((p - 2.25) / 0.65);
      parts.forEach((m, j) => {
        m.visible = done;
        m.position.y =
          top +
          t / 2 +
          (0.1 + (j % 2) * 0.07) * Math.max(lift, 0) +
          boom * 0.12;
      });
      slugs.forEach(({ m, seed }) => {
        const fall = ease((p - 2.02) / 0.3);
        m.visible = done;
        m.position.y = lerp(top + t / 2, 0.51 + t / 2, fall);
        m.rotation.set(-Math.PI / 2 + Math.sin(seed) * 0.03 * fall, 0, 0);
      });
      const drawn = working ? stop[i - 1] : 0;
      kerf.visible = hot.visible = working;
      if (drawn !== last) {
        last = drawn;
        kerfGeo.setDrawRange(0, drawn);
        const tail = Math.min(drawn, 90);
        hot.geometry.setDrawRange(drawn - tail, tail);
      }
      glow.visible = sparks.visible = on;
      glow.position.set(point.x, top + t + 0.008, point.z);
      if (on) {
        const v = sparkGeo.attributes.position as T.BufferAttribute;
        for (let j = 0; j < 70; j++) {
          const r = (time * 2.2 + j * 0.618) % 1,
            g = j * 2.399,
            s = 0.05 + ((j * 37) % 11) * 0.012;
          const at = (e: number) =>
            [
              point.x + Math.cos(g) * s * e,
              top - 0.004 - e * 0.1 - e * e * 0.24,
              point.z + Math.sin(g) * s * e,
            ] as const;
          v.setXYZ(j * 2, ...at(r));
          v.setXYZ(j * 2 + 1, ...at(Math.min(1, r + 0.07)));
        }
        v.needsUpdate = true;
      }
    },
  });
}
