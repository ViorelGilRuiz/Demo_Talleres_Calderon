import * as T from "three";
import * as F from "./perfiles";
import { ease, kit, lerp, range, spread, type Move, type V } from "./kit";
import type { Lab } from "./materiales";

export function torno(lab: Lab) {
  const k = kit(lab);
  const ax = 1.12; // altura del eje
  const fix = (boom: V): Move => ({ at: -1, boom });
  const X = (g: T.BufferGeometry) => g; // las piezas de revolución giran en Z y se tumban a X
  const lie: V = [0, Math.PI / 2, 0];
  // Armarios y bandeja de viruta
  for (const [x, w] of [
    [-0.42, 0.72],
    [1.36, 0.5],
  ]) {
    k.block(
      "navy",
      [x, 0.34, -0.02],
      [w, 0.62, 0.5],
      fix([0, -0.02, 0]),
      undefined,
      0.012,
    );
    k.block(
      "tool",
      [x, 0.02, -0.02],
      [w - 0.04, 0.04, 0.46],
      fix([0, -0.02, 0]),
      undefined,
      0.004,
    );
    k.block(
      "navy",
      [x, 0.36, 0.232],
      [w - 0.12, 0.44, 0.012],
      fix([0, -0.02, 0.12]),
      undefined,
      0.006,
    );
  }
  k.put(
    k.shape("bandeja", () =>
      F.extrude(
        F.ribbon(
          [
            [-0.33, 0.07],
            [-0.3, 0],
            [0.36, 0],
            [0.39, 0.07],
          ],
          0.006,
        ),
        2.5,
        0,
      ),
    ),
    "tool",
    [0.42, 0.66, 0],
    fix([0, 0.05, 0]),
    [0, -Math.PI / 2, 0],
  );
  // Bancada: dos guías con prisma y costillas
  const bed = fix([0, 0.18, 0]);
  const way = (v: boolean): F.P2[] =>
    v
      ? [
          [-0.055, 0],
          [0.055, 0],
          [0.055, 0.03],
          [0.03, 0.05],
          [0.03, 0.17],
          [0.055, 0.185],
          [0.055, 0.215],
          [0.022, 0.215],
          [0, 0.24],
          [-0.022, 0.215],
          [-0.055, 0.215],
          [-0.055, 0.185],
          [-0.03, 0.17],
          [-0.03, 0.05],
          [-0.055, 0.03],
        ]
      : [
          [-0.055, 0],
          [0.055, 0],
          [0.055, 0.03],
          [0.03, 0.05],
          [0.03, 0.17],
          [0.055, 0.185],
          [0.055, 0.222],
          [-0.055, 0.222],
          [-0.055, 0.185],
          [-0.03, 0.17],
          [-0.03, 0.05],
          [-0.055, 0.03],
        ];
  k.put(
    k.shape("guiaV", () => F.extrude(F.cutShape(way(true)), 2.24, 0.002)),
    "bright",
    [0.52, 0.67, 0.15],
    bed,
    lie,
  );
  k.put(
    k.shape("guiaP", () => F.extrude(F.cutShape(way(false)), 2.24, 0.002)),
    "bright",
    [0.52, 0.67, -0.15],
    bed,
    lie,
  );
  for (const x of spread(-0.45, 1.5, 7))
    k.block("tool", [x, 0.76, 0], [0.04, 0.13, 0.22], bed, undefined, 0.006);
  // Cabezal
  const hs = fix([-0.35, 0.1, 0]);
  k.put(
    k.shape("cabezal", () =>
      F.extrude(
        F.cutShape([
          [-0.25, 0, 0.01],
          [0.25, 0, 0.01],
          [0.27, 0.3, 0.03],
          [0.24, 0.52, 0.06],
          [-0.22, 0.54, 0.05],
          [-0.27, 0.3, 0.03],
        ]),
        0.52,
        0.008,
        8,
      ),
    ),
    "cream",
    [-0.5, 0.89, 0],
    hs,
    lie,
  );
  k.block(
    "tool",
    [-0.5, 1.33, 0.2665],
    [0.42, 0.075, 0.004],
    hs,
    [-0.13, 0, 0],
    0.001,
  );
  for (const x of [-0.64, -0.5, -0.36]) {
    k.put(
      k.shape("mando", () =>
        F.lathe(
          [
            [0, 0],
            [0.036, 0],
            [0.036, 0.018],
            [0.02, 0.024],
            [0.02, 0.04],
            [0, 0.04],
          ],
          28,
        ),
      ),
      "tool",
      [x, 1.02, 0.252],
      hs,
    );
    k.put(
      k.shape("palanca", () =>
        F.sweep(
          [
            [0, 0, 0.03],
            [0.012, 0.03, 0.045],
            [0.03, 0.12, 0.06],
          ],
          0.012,
          0.02,
          10,
        ),
      ),
      "bright",
      [x, 1.02, 0.252],
      hs,
      [0, 0, x * 1.6 + 0.6],
    );
    k.put(
      k.shape("pomo", () => new T.SphereGeometry(0.014, 16, 12).toNonIndexed()),
      "tool",
      [
        x + 0.03 * Math.cos(x * 1.6 + 0.6) - 0.12 * Math.sin(x * 1.6 + 0.6),
        1.02 + 0.12 * Math.cos(x * 1.6 + 0.6) + 0.03 * Math.sin(x * 1.6 + 0.6),
        0.312,
      ],
      hs,
    );
  }
  k.put(
    k.shape("tapaT", () =>
      F.lathe(
        [
          [0, 0],
          [0.115, 0],
          [0.115, 0.02],
          [0.095, 0.03],
          [0.095, 0.05],
          [0, 0.05],
        ],
        48,
      ),
    ),
    "bright",
    [-0.24, ax, 0],
    hs,
    lie,
  );
  // Husillo de roscar, barra de cilindrar y sus soportes
  for (const [y, d, fine] of [
    [0.86, 0.032, true],
    [0.795, 0.024, false],
  ] as const)
    k.put(
      k.shape(`barra${y}`, () => {
        const g = fine
          ? F.stud(d, 1.9, true, 0.012)
          : F.extrude(F.section.pipe(d), 1.9, 0.001, 14);
        g.userData.edge = 85;
        return g;
      }),
      "bright",
      [0.66, y, 0.255],
      fix([0, 0.05, 0.3]),
      lie,
    );
  for (const x of [-0.24, 1.6])
    k.block(
      "cream",
      [x, 0.828, 0.24],
      [0.07, 0.15, 0.1],
      fix([0, 0.05, 0.3]),
      undefined,
      0.01,
    );

  // Plato de tres garras y barra
  const x0 = -0.08,
    x1 = 0.86,
    stop = 0.16,
    D = 0.15,
    d = 0.118;
  const spin = k.rig(() => {
    const m = fix([0.0, 0, 0]);
    k.put(
      k.shape("plato", () =>
        X(
          F.lathe(
            [
              [0, 0],
              [0.15, 0],
              [0.156, 0.006],
              [0.156, 0.03],
              [0.152, 0.034],
              [0.152, 0.04],
              [0.16, 0.044],
              [0.16, 0.108],
              [0.154, 0.114],
              [0.045, 0.114],
              [0.045, 0.06],
              [0, 0.06],
            ],
            72,
          ),
        ),
      ),
      "bright",
      [-0.19, 0, 0],
      m,
      lie,
    );
    range(3).forEach((i) => {
      const a = (i * Math.PI * 2) / 3,
        q = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), a);
      const at = (x: number, r: number): V => [
        x,
        Math.cos(a) * r,
        Math.sin(a) * r,
      ];
      const j = fix(at(0.12, 0.06));
      // Ranura, base y garra escalonada
      k.put(
        k.shape("ranura", () => F.block(0.004, 0.1, 0.05, 0.001)),
        "tool",
        at(-0.0745, 0.105),
        m,
        q,
      );
      k.put(
        k.shape("baseG", () => F.block(0.022, 0.092, 0.036, 0.003)),
        "tool",
        at(-0.064, 0.108),
        j,
        q,
      );
      k.put(
        k.shape("garra", () =>
          F.extrude(
            F.cutShape([
              [0, 0.0],
              [0.07, 0.0, 0.003],
              [0.07, 0.022, 0.003],
              [0.046, 0.022],
              [0.046, 0.046, 0.003],
              [0.024, 0.046],
              [0.024, 0.076, 0.003],
              [0, 0.076],
            ]),
            0.036,
            0.002,
          ),
        ),
        "tool",
        at(-0.054, D / 2),
        j,
        q,
      );
      for (const r of [0.092, 0.132])
        k.put(
          k.shape("allen", () =>
            F.lathe(
              [
                [0, 0.004],
                [0.0045, 0.004],
                [0.0045, 0.009],
                [0.008, 0.009],
                [0.008, 0],
                [0, 0],
              ],
              20,
            ),
          ),
          "zinc",
          at(r < 0.1 ? -0.009 : -0.031, r),
          j,
          q
            .clone()
            .multiply(
              new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI / 2, 0)),
            ),
        );
      const b = a + Math.PI / 3;
      k.put(
        k.shape("llave", () =>
          F.extrude(F.section.pipe(0.026), 0.004, 0.0005, 14),
        ),
        "tool",
        [-0.114, Math.cos(b) * 0.1595, Math.sin(b) * 0.1595],
        m,
        new T.Quaternion().setFromUnitVectors(
          new T.Vector3(0, 0, 1),
          new T.Vector3(0, Math.cos(b), Math.sin(b)),
        ),
      );
    });
  });
  spin.position.y = ax;
  const bar = (dia: number, mat: "raw" | "bright" | "tool", seg = 72) => {
    const m = k.mesh(
      F.lathe(
        [
          [0, 0],
          [dia / 2, 0],
          [dia / 2, 1],
          [0, 1],
        ],
        seg,
      ),
      mat,
      40,
    );
    m.rotation.y = Math.PI / 2;
    return m;
  };
  const raw = bar(D, "raw"),
    done = bar(d, "bright"),
    neck = bar(0.09, "bright"),
    done2 = bar(d, "bright"),
    tip = k.mesh(
      F.lathe(
        [
          [0, 0],
          [d / 2, 0],
          [d / 2 - 0.006, 0.006],
          [0.02, 0.006],
          [0.008, -0.01],
          [0, -0.01],
        ],
        72,
      ),
      "bright",
      40,
    );
  tip.rotation.y = Math.PI / 2;
  const turning = new T.Group();
  turning.add(raw, done, neck, done2, tip);
  spin.add(turning);

  // Contrapunto con punto giratorio
  const ts = fix([0.4, 0.1, 0]);
  k.put(
    k.shape("contra", () =>
      F.extrude(
        F.cutShape([
          [-0.13, 0, 0.01],
          [0.13, 0, 0.01],
          [0.12, 0.05, 0.03],
          [0.065, 0.1, 0.05],
          [0.075, 0.2, 0.05],
          [0.045, 0.29, 0.045],
          [-0.045, 0.29, 0.045],
          [-0.075, 0.2, 0.05],
          [-0.065, 0.1, 0.05],
          [-0.12, 0.05, 0.03],
        ]),
        0.25,
        0.008,
        8,
      ),
    ),
    "cream",
    [1.28, 0.9, 0],
    ts,
    lie,
  );
  k.block("tool", [1.28, 0.9, 0], [0.3, 0.03, 0.42], ts, undefined, 0.005);
  k.put(
    k.shape("cana", () =>
      F.lathe(
        [
          [0, 0],
          [0.034, 0],
          [0.034, 0.16],
          [0, 0.16],
        ],
        36,
      ),
    ),
    "bright",
    [1.0, ax, 0],
    ts,
    lie,
  );
  k.put(
    k.shape("punto", () =>
      F.lathe(
        [
          [0, -0.012],
          [0.024, 0.034],
          [0.024, 0.05],
          [0.032, 0.052],
          [0.032, 0.115],
          [0.02, 0.12],
          [0.02, 0.135],
          [0, 0.135],
        ],
        40,
      ),
    ),
    "bright",
    [x1 + 0.006, ax, 0],
    ts,
    lie,
  );
  const wheel = (r: number) => {
    const ring = new T.TorusGeometry(r, r * 0.11, 12, 44).toNonIndexed(),
      spokes = range(3).map((i) => {
        const b = new T.CylinderGeometry(
          r * 0.07,
          r * 0.09,
          r,
          10,
        ).toNonIndexed();
        b.translate(0, r / 2, 0);
        b.rotateZ((i * Math.PI * 2) / 3);
        return b;
      }),
      grip = new T.CylinderGeometry(
        r * 0.13,
        r * 0.1,
        r * 0.6,
        14,
      ).toNonIndexed();
    grip.rotateX(Math.PI / 2);
    grip.translate(0, r, r * 0.4);
    const hub = new T.CylinderGeometry(
      r * 0.22,
      r * 0.26,
      r * 0.4,
      20,
    ).toNonIndexed();
    hub.rotateX(Math.PI / 2);
    return F.merge([ring, ...spokes, grip, hub]);
  };
  k.put(
    k.shape("volanteC", () => wheel(0.075)),
    "bright",
    [1.44, ax, 0],
    ts,
    lie,
  );
  k.put(
    k.shape("bloqueo", () =>
      F.sweep(
        [
          [0, 0, 0],
          [0, 0.05, 0],
          [0.06, 0.13, 0.02],
        ],
        0.014,
        0.02,
        10,
      ),
    ),
    "bright",
    [1.21, 1.18, 0],
    ts,
  );

  // Carro: delantal, carro transversal, torreta y herramienta
  let cross!: T.Group;
  const carriage = k.rig(() => {
    const c = fix([0, 0.12, 0.35]);
    k.block(
      "cream",
      [0.02, 0.905, 0.01],
      [0.3, 0.045, 0.44],
      c,
      undefined,
      0.008,
    );
    k.block(
      "cream",
      [0.02, 0.81, 0.29],
      [0.27, 0.2, 0.09],
      c,
      undefined,
      0.012,
    );
    k.put(
      k.shape("volanteD", () => wheel(0.07)),
      "bright",
      [-0.06, 0.83, 0.37],
      c,
    );
    k.put(
      k.shape("volanteT", () => wheel(0.036)),
      "bright",
      [0.1, 0.905, 0.37],
      c,
    );
    k.put(
      k.shape("palD", () =>
        F.sweep(
          [
            [0, 0, 0],
            [0, 0, 0.03],
            [0.02, -0.09, 0.05],
          ],
          0.012,
          0.015,
          10,
        ),
      ),
      "bright",
      [0.09, 0.8, 0.335],
      c,
    );
    cross = k.rig(() => {
      const q = fix([0, 0.3, 0.45]);
      k.block(
        "tool",
        [0.02, 0.94, 0.16],
        [0.13, 0.026, 0.3],
        q,
        undefined,
        0.003,
      );
      k.block(
        "bright",
        [0.02, 0.965, 0.19],
        [0.15, 0.028, 0.2],
        q,
        undefined,
        0.004,
      );
      k.block(
        "bright",
        [0.02, 0.992, 0.19],
        [0.1, 0.028, 0.17],
        q,
        undefined,
        0.004,
      );
      k.block(
        "tool",
        [0.02, 1.054, 0.2],
        [0.095, 0.098, 0.095],
        q,
        undefined,
        0.005,
      );
      k.put(
        k.shape("torre", () =>
          F.lathe(
            [
              [0, 0],
              [0.024, 0],
              [0.024, 0.02],
              [0.012, 0.024],
              [0.012, 0.045],
              [0, 0.045],
            ],
            24,
          ),
        ),
        "bright",
        [0.02, 1.103, 0.2],
        q,
        [-Math.PI / 2, 0, 0],
      );
      k.put(
        k.shape("palT", () =>
          F.sweep(
            [
              [0, 0.035, 0],
              [0.05, 0.05, 0.01],
              [0.12, 0.09, 0.03],
            ],
            0.012,
            0.03,
            10,
          ),
        ),
        "bright",
        [0.02, 1.103, 0.2],
        q,
      );
      // Portaherramientas con plaquita de metal duro
      k.block(
        "tool",
        [-0.033, 1.09, 0.2],
        [0.012, 0.09, 0.08],
        q,
        undefined,
        0.002,
      );
      k.put(
        k.shape("mango", () =>
          F.cut(
            [
              [-0.012, 0.005],
              [0.012, 0.012],
              [0.012, 0.17],
              [-0.012, 0.17],
            ],
            0.022,
          ),
        ),
        "tool",
        [-0.026, ax - 0.0165, 0],
        q,
        [Math.PI / 2, 0, 0],
      );
      for (const z of [0.175, 0.2, 0.225])
        k.put(
          k.shape("m8t", () => F.bolt(0.008, 0.012)),
          "zinc",
          [-0.026, 1.135, z],
          q,
          [-Math.PI / 2, 0, 0],
        );
      k.put(
        k.shape("plaquita", () =>
          F.cut(
            [
              [-0.013, 0, 0.0008],
              [0.006, 0.0045, 0.001],
              [0.004, 0.021, 0.001],
              [-0.0145, 0.0165, 0.001],
            ],
            0.0045,
            [[-0.004, 0.0105, 0.004]],
          ),
        ),
        "carbide",
        [0.013, ax - 0.0022, 0],
        q,
        [Math.PI / 2, 0, 0],
      );
    });
  });
  // Viruta en espiral y restos en la bandeja
  const curl = (turns: number, r: number, l: number) =>
    F.sweep(
      range(turns * 12).map((i): V => [
        (i / (turns * 12)) * l,
        Math.cos(i / 1.9) * r * (1 + i * 0.004),
        Math.sin(i / 1.9) * r,
      ]),
      0.0024,
      0,
      5,
    );
  const chip = k.mesh(curl(9, 0.009, 0.13), "bright", 0);
  range(26).forEach((i) => {
    const a = i * 2.4;
    k.put(
      k.shape(`resto${i % 3}`, () =>
        curl(4 + (i % 3) * 2, 0.007 + (i % 3) * 0.002, 0.05 + (i % 3) * 0.02),
      ),
      "bright",
      [
        0.45 + Math.cos(a) * 0.3 * ((i % 7) / 7),
        0.676,
        0.02 + Math.sin(a) * 0.2 * ((i % 5) / 5),
      ],
      { at: 1 + i * 0.033, dur: 0.14, over: [0, 0.05, 0] },
      [0, a, 0],
    );
  });
  const span = (m: T.Mesh, a: number, b: number) => {
    m.visible = b - a > 0.0005;
    m.scale.z = Math.max(0.0005, b - a);
    m.position.x = a;
  };
  const g0 = 0.6,
    gw = 0.032;
  return k.finish({
    view: { from: [2.15, 2.05, 2.25], to: [0.4, 0.86, 0] },
    ground: 0,
    shots: {
      0: { from: [1.35, 1.72, 1.3], to: [0.16, 1.05, 0] },
      1: { from: [1.15, 1.58, 0.98], to: [0.36, 1.08, 0.03] },
      2: { from: [1.1, 1.5, 0.78], to: [0.5, 1.1, 0.02] },
    },
    tips: [
      { at: [-0.05, ax + 0.13, 0.03], step: 0 },
      { at: [x1 + 0.09, ax + 0.03, 0.02], step: 0 },
      { at: [0.3, ax + 0.05, 0.05], step: 1 },
    ],
    tick(p, boom) {
      const run = Math.max(0, p - 0.72);
      spin.rotation.x = -run * Math.PI * 9.5;
      const enter = 1 - ease(p / 0.55);
      turning.position.set(enter * 0.0, 0, 0);
      const cut = T.MathUtils.clamp((p - 1.06) / 0.86, 0, 1),
        cx = lerp(x1, stop, cut);
      span(raw, x0, cx);
      const groove = T.MathUtils.clamp((p - 2.3) / 0.35, 0, 1),
        has = groove > 0;
      span(done, cx, has ? g0 - gw / 2 : x1);
      span(done2, g0 + gw / 2, x1);
      done2.visible = has;
      span(neck, g0 - gw / 2, g0 + gw / 2);
      neck.visible = has;
      const depth = lerp(d, 0.09, groove);
      neck.scale.x = neck.scale.y = depth / 0.09;
      tip.position.x = x1;
      tip.visible = cut > 0.004;
      raw.position.y = enter * 0.0;
      // Avance, retirada, aproximación a la ranura y salida
      const toGroove = ease((p - 2.02) / 0.2),
        leave = ease((p - 2.68) / 0.26);
      const x =
        p < 1
          ? lerp(x1 + 0.12, x1 + 0.03, ease((p - 0.6) / 0.4))
          : p < 2
            ? cx
            : lerp(stop, g0, toGroove);
      const r =
        p < 1.06
          ? lerp(d / 2 + 0.05, d / 2, ease((p - 0.7) / 0.3))
          : p < 2
            ? d / 2
            : d / 2 +
              Math.sin(toGroove * Math.PI) * 0.035 -
              (d / 2 - 0.045) * groove +
              leave * 0.12;
      carriage.position.x = x;
      cross.position.z = r;
      const cutting = (cut > 0 && cut < 1) || (groove > 0 && groove < 1);
      chip.visible = cutting && boom < 0.01;
      chip.position.set(x + 0.004, ax + 0.004, r + 0.012);
      chip.rotation.set(-run * 40, 0.5, -0.9);
    },
  });
}
