import * as T from "three";
import type { ModelName } from "./pasos";

type V = [number, number, number];
type Move = { at: number; dur?: number; from?: V };
type Part = {
  pos: T.Vector3;
  quat: T.Quaternion;
  scale: T.Vector3;
  from: T.Vector3;
  at: number;
  dur: number;
};
export type Scene3D = {
  group: T.Group;
  view: { from: V; to: V };
  update: (p: number, time: number) => void;
  dispose: () => void;
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const range = (n: number) => [...Array(n).keys()];
const steel = (color: number, metalness = 0.55, roughness = 0.42) =>
  new T.MeshStandardMaterial({ color, metalness, roughness });

/** Agrupa las piezas repetidas por forma y material para dibujarlas en pocas llamadas. */
function kit() {
  const group = new T.Group();
  const shapes = {
    box: new T.BoxGeometry(1, 1, 1),
    cyl: new T.CylinderGeometry(0.5, 0.5, 1, 28),
    hex: new T.CylinderGeometry(0.5, 0.5, 1, 6),
  };
  const mats = {
    blue: steel(0x0f6fb4, 0.35),
    navy: steel(0x0a3159, 0.35),
    zinc: steel(0xb9c6d1, 0.6),
    inox: steel(0xdfe7ed, 0.9, 0.22),
    dark: steel(0x3a4651, 0.6, 0.5),
    white: steel(0xf2f6f9, 0.1, 0.55),
    concrete: new T.MeshStandardMaterial({ color: 0xc3c9cd, roughness: 0.95 }),
  };
  type Mat = keyof typeof mats;
  const bins = new Map<string, Part[]>();
  const add = (
    shape: keyof typeof shapes,
    mat: Mat,
    pos: V,
    scale: V,
    move: Move,
    quat = new T.Quaternion(),
  ) => {
    const key = shape + "|" + mat;
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key)!.push({
      pos: new T.Vector3(...pos),
      scale: new T.Vector3(...scale),
      quat,
      from: new T.Vector3(...(move.from ?? [0, 0, 0])),
      at: move.at,
      dur: move.dur ?? 0.4,
    });
  };
  const box = (mat: Mat, pos: V, size: V, move: Move, rot: V = [0, 0, 0]) =>
    add(
      "box",
      mat,
      pos,
      size,
      move,
      new T.Quaternion().setFromEuler(new T.Euler(...rot)),
    );
  /** Barra entre dos puntos. */
  const bar = (mat: Mat, a: V, b: V, w: number, move: Move, round = false) => {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b);
    const len = A.distanceTo(B);
    const q = new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      B.clone().sub(A).normalize(),
    );
    const m = A.lerp(B, 0.5);
    add(round ? "cyl" : "box", mat, [m.x, m.y, m.z], [w, len, w], move, q);
  };
  /** Perfil en H vertical. */
  const column = (
    mat: Mat,
    x: number,
    z: number,
    y0: number,
    y1: number,
    s: number,
    move: Move,
  ) => {
    const h = y1 - y0,
      y = (y0 + y1) / 2;
    box(mat, [x, y, z], [s * 0.86, h, s * 0.1], move);
    for (const k of [-1, 1])
      box(mat, [x + k * s * 0.45, y, z], [s * 0.1, h, s], move);
  };
  const cyl = (
    mat: Mat,
    pos: V,
    d: number,
    h: number,
    move: Move,
    rot: V = [0, 0, 0],
    shape: "cyl" | "hex" = "cyl",
  ) =>
    add(
      shape,
      mat,
      pos,
      [d, h, d],
      move,
      new T.Quaternion().setFromEuler(new T.Euler(...rot)),
    );
  const extra: { dispose: () => void }[] = [];
  const mesh = (geo: T.BufferGeometry, mat: T.Material) => {
    const m = new T.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
    extra.push(geo, mat);
    return m;
  };
  function finish(
    view: Scene3D["view"],
    tick?: (p: number, time: number) => void,
  ): Scene3D {
    const made = [...bins].map(([key, parts]) => {
      const [shape, mat] = key.split("|") as [keyof typeof shapes, Mat];
      const inst = new T.InstancedMesh(shapes[shape], mats[mat], parts.length);
      inst.castShadow = inst.receiveShadow = true;
      inst.frustumCulled = false;
      group.add(inst);
      return { inst, parts };
    });
    const m = new T.Matrix4(),
      v = new T.Vector3();
    return {
      group,
      view,
      update(p, time) {
        for (const { inst, parts } of made) {
          let n = 0;
          for (const part of parts) {
            const raw = (p - part.at) / part.dur;
            if (raw <= 0 && part.at >= 0) continue;
            const u = part.at < 0 ? 1 : ease(raw);
            v.copy(part.from)
              .multiplyScalar(1 - u)
              .add(part.pos);
            inst.setMatrixAt(n++, m.compose(v, part.quat, part.scale));
          }
          inst.count = n;
          inst.instanceMatrix.needsUpdate = true;
        }
        tick?.(p, time);
      },
      dispose() {
        made.forEach(({ inst }) => inst.dispose());
        Object.values(shapes).forEach((g) => g.dispose());
        Object.values(mats).forEach((x) => x.dispose());
        extra.forEach((x) => x.dispose());
      },
    };
  }
  return { group, mats, box, bar, column, cyl, mesh, finish };
}

function nave() {
  const k = kit();
  const W = 7,
    H = 5,
    bays = 6,
    gap = 4,
    z0 = (-bays * gap) / 2;
  const roof = (x: number) => H + 1.5 - Math.abs(x) * 0.13;
  k.box("concrete", [0, -0.2, 0], [W * 2 + 2.4, 0.4, bays * gap + 2.4], {
    at: -1,
  });
  for (const i of range(bays + 1)) {
    const z = z0 + i * gap;
    for (const s of [-1, 1]) {
      const t = i * 0.06;
      k.box("zinc", [s * W, 0.05, z], [0.85, 0.1, 0.85], {
        at: t,
        from: [0, 1.2, 0],
      });
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          k.cyl("dark", [s * W + a * 0.31, 0.17, z + b * 0.31], 0.09, 0.26, {
            at: t + 0.3,
            dur: 0.3,
            from: [0, 0.8, 0],
          });
      k.column("blue", s * W, z, 0.1, H + 0.55, 0.42, {
        at: 1 + i * 0.08,
        from: [0, 5, 0],
      });
    }
    // Cercha triangulada, montada en el suelo e izada completa
    const move = { at: 2 + i * 0.09, from: [0, 4, 0] as V };
    const n = 12,
      xs = range(n + 1).map((j) => -W + (j * 2 * W) / n);
    k.bar("zinc", [-W, H - 0.1, z], [W, H - 0.1, z], 0.17, move);
    for (const s of [-1, 1])
      k.bar("zinc", [s * W, roof(W), z], [0, roof(0), z], 0.17, move);
    xs.forEach((x, j) => {
      if (j && j < n)
        k.bar("zinc", [x, H - 0.1, z], [x, roof(x), z], 0.09, move);
      if (j < n) {
        const up = j < n / 2;
        k.bar(
          "zinc",
          [x, up ? roof(x) : H - 0.1, z],
          [xs[j + 1], up ? H - 0.1 : roof(xs[j + 1]), z],
          0.09,
          move,
        );
      }
    });
  }
  const L = bays * gap + 0.5;
  for (const j of range(11)) {
    const x = -W + (j * 2 * W) / 10;
    k.box("zinc", [x, roof(x) + 0.17, 0], [0.11, 0.18, L], {
      at: 3 + j * 0.03,
      from: [0, 2.5, 0],
    });
  }
  for (const s of [-1, 1])
    for (const y of [1.6, 3.3])
      k.box("zinc", [s * (W + 0.26), y, 0], [0.1, 0.14, L], {
        at: 3.3,
        from: [s * 2, 0, 0],
      });
  for (const i of [0, bays - 1])
    for (const s of [-1, 1]) {
      const a = z0 + i * gap,
        b = a + gap;
      k.bar("navy", [s * W, 0.3, a], [s * W, H, b], 0.08, { at: 3.5 }, true);
      k.bar("navy", [s * W, H, a], [s * W, 0.3, b], 0.08, { at: 3.5 }, true);
    }
  // Se deja sin cubrir el primer vano para que se vea la estructura
  const cover = bays * 4 - 4,
    slope = Math.atan(0.13);
  for (const j of range(cover))
    for (const s of [-1, 1]) {
      const z = z0 + gap + 0.5 + j,
        t = 4 + (j / cover) * 0.5;
      const mat = j % 8 === 5 ? "blue" : "white";
      k.box(
        mat,
        [s * (W / 2 + 0.1), roof(W / 2) + 0.31, z],
        [W + 0.5, 0.07, 0.98],
        { at: t, from: [0, 3, 0] },
        [0, 0, -s * slope],
      );
      for (const r of [-0.3, 0, 0.3])
        k.box(
          mat,
          [s * (W / 2 + 0.1), roof(W / 2) + 0.37, z + r],
          [W + 0.5, 0.07, 0.07],
          { at: t, from: [0, 3, 0] },
          [0, 0, -s * slope],
        );
      k.box("navy", [s * (W + 0.36), 0.75, z], [0.08, 1.4, 0.98], {
        at: t + 0.05,
        from: [s * 3, 0, 0],
      });
      k.box("white", [s * (W + 0.36), 3.5, z], [0.08, 4.1, 0.98], {
        at: t + 0.1,
        from: [s * 3, 0, 0],
      });
      for (const r of [-0.25, 0.25])
        k.box("white", [s * (W + 0.42), 3.5, z + r], [0.06, 4.1, 0.09], {
          at: t + 0.1,
          from: [s * 3, 0, 0],
        });
    }
  return k.finish({ from: [27, 15, -35], to: [0, 2, -0.8] });
}

function union() {
  const k = kit();
  const all = { at: -1 };
  k.box("blue", [0, 0, 0], [0.1, 6, 1.5], all);
  for (const s of [-1, 1]) k.box("blue", [s * 0.8, 0, 0], [0.16, 6, 1.6], all);
  k.box("blue", [0, 0, 0], [1.5, 6, 0.1], all);
  for (const y of [-0.86, 0.86])
    for (const s of [-1, 1])
      k.box("navy", [0, y, s * 0.4], [1.44, 0.14, 0.68], {
        at: 0.05,
        from: [0, 0, s * 2],
      });
  const beam = { at: 1, dur: 0.75, from: [4, 0, 0] as V };
  k.box("zinc", [1.0, 0, 0], [0.18, 2.5, 1.3], beam);
  k.box("zinc", [3.6, 0, 0], [5, 1.6, 0.1], beam);
  for (const s of [-1, 1])
    k.box("zinc", [3.6, s * 0.86, 0], [5, 0.15, 1.1], beam);
  for (const [i, y] of [-1.08, -0.45, 0.45, 1.08].entries())
    for (const z of [-0.42, 0.42]) {
      const move = { at: 2 + i * 0.12, dur: 0.5, from: [2.6, 0, 0] as V };
      const r: V = [0, 0, Math.PI / 2];
      k.cyl("dark", [0.95, y, z], 0.15, 0.8, move, r);
      k.cyl("inox", [1.12, y, z], 0.36, 0.05, move, r);
      k.cyl("dark", [1.21, y, z], 0.29, 0.15, move, r, "hex");
      k.cyl(
        "dark",
        [0.64, y, z],
        0.29,
        0.15,
        { at: 2.4 + i * 0.05, from: [-0.5, 0, 0] },
        r,
        "hex",
      );
    }
  return k.finish({ from: [8.3, 4.6, 10.6], to: [1.7, -0.2, 0] });
}

function marquesina() {
  const k = kit();
  k.box("concrete", [0, -0.1, 0], [9.5, 0.2, 15], { at: -1 });
  const top = (x: number) => 3.5 + (x + 2.2) * 0.12;
  for (const i of range(4)) {
    const z = -6 + i * 4;
    k.box("zinc", [-2.2, 0.05, z], [0.7, 0.1, 0.7], { at: i * 0.08 });
    k.column("navy", -2.2, z, 0.1, 3.5, 0.4, { at: i * 0.1, from: [0, 3, 0] });
    const move = { at: 1 + i * 0.1, from: [0, 2.5, 0] as V };
    // Viga de canto variable, resuelta por tramos
    for (const j of range(12)) {
      const x = -3 + j * 0.6,
        h = 0.62 - j * 0.037;
      k.box(
        "navy",
        [x + 0.3, top(x) + 0.1 - h / 2, z],
        [0.61, h, 0.12],
        move,
        [0, 0, 0.12],
      );
      k.box(
        "navy",
        [x + 0.3, top(x) + 0.12, z],
        [0.61, 0.07, 0.34],
        move,
        [0, 0, 0.12],
      );
    }
  }
  for (const j of range(6)) {
    const x = -2.8 + j * 1.35;
    k.box("zinc", [x, top(x) + 0.26, 0], [0.12, 0.17, 13.6], {
      at: 2 + j * 0.06,
      from: [0, 1.8, 0],
    });
  }
  for (const j of range(14)) {
    const z = -6.5 + j;
    const move = { at: 3 + j * 0.035, from: [0, 2.5, 0] as V };
    k.box(
      "white",
      [0.6, top(0.6) + 0.39, z],
      [7.7, 0.06, 0.98],
      move,
      [0, 0, 0.12],
    );
    for (const r of [-0.3, 0, 0.3])
      k.box(
        "white",
        [0.6, top(0.6) + 0.44, z + r],
        [7.7, 0.06, 0.07],
        move,
        [0, 0, 0.12],
      );
  }
  k.box("blue", [4.45, top(4.45) + 0.28, 0], [0.12, 0.42, 14.1], {
    at: 3.6,
    from: [2, 0, 0],
  });
  k.box("zinc", [-3.33, 3.5, 0], [0.26, 0.24, 14.1], {
    at: 3.6,
    from: [-2, 0, 0],
  });
  return k.finish({ from: [13.5, 3.4, 20], to: [0.6, 2, 0] });
}

function escalera() {
  const k = kit();
  const n = 11,
    run = 0.42,
    rise = 0.29;
  const at = (i: number): V => [-2.3 + i * run, 0.15 + i * rise, 0];
  k.box("concrete", [0, -0.1, 0], [8.4, 0.2, 4], { at: -1 });
  const W = 0.95;
  for (const s of [-1, 1]) {
    const a = at(-0.6),
      b = at(n - 0.2);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
      ang = Math.atan2(rise, run);
    k.box(
      "navy",
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, s * W],
      [len, 0.4, 0.1],
      { at: 0.05 + (s + 1) * 0.12, dur: 0.6, from: [0, 0, s * 3] },
      [0, 0, ang],
    );
  }
  const [ex, ey] = at(n);
  const land: Move = { at: 0.4, from: [0, 2, 0] };
  k.box("navy", [ex + 0.62, ey - 0.12, 0], [1.6, 0.24, 2], land);
  for (const s of [-1, 1])
    k.box(
      "navy",
      [ex + 1.25, ey / 2 - 0.12, s * 0.85],
      [0.18, ey - 0.2, 0.18],
      land,
    );
  for (const i of range(n)) {
    const [x, y] = at(i);
    k.box("zinc", [x + 0.05, y + 0.05, 0], [0.46, 0.06, W * 2 - 0.1], {
      at: 1 + i * 0.05,
      from: [0, 1.6, 0],
    });
    k.box("dark", [x + 0.27, y + 0.055, 0], [0.04, 0.075, W * 2 - 0.1], {
      at: 1 + i * 0.05,
      from: [0, 1.6, 0],
    });
  }
  k.box("zinc", [ex + 0.62, ey + 0.03, 0], [1.6, 0.06, 1.96], {
    at: 1.6,
    from: [0, 1.6, 0],
  });
  for (const s of [-1, 1]) {
    const z = s * W;
    for (const i of [0, 2.5, 5, 7.5, 10]) {
      const [x, y] = at(i);
      k.bar(
        "inox",
        [x, y, z],
        [x, y + 1.1, z],
        0.055,
        { at: 2 + i * 0.02, from: [0, 1.4, 0] },
        true,
      );
    }
    for (const x of [ex + 0.55, ex + 1.38])
      k.bar(
        "inox",
        [x, ey, z],
        [x, ey + 1.1, z],
        0.055,
        { at: 2.25, from: [0, 1.4, 0] },
        true,
      );
    for (const [h, w] of [
      [1.1, 0.075],
      [0.8, 0.03],
      [0.55, 0.03],
      [0.3, 0.03],
    ]) {
      const [ax, ay] = at(0),
        move: Move = { at: 2.4 + (1.1 - h) * 0.2, from: [0, 0.8, 0] };
      const corner: V = [ex + 0.05, ey + h, z];
      k.bar("inox", [ax, ay + h, z], corner, w, move, true);
      k.bar("inox", corner, [ex + 1.38, ey + h, z], w, move, true);
    }
  }
  return k.finish({ from: [-6, 4.8, 10], to: [0.5, 2.05, 0] });
}

function contenedor() {
  const k = kit();
  const L = 6.4,
    W = 2.4,
    H = 1.9,
    y0 = 0.55;
  for (const s of [-1, 1])
    k.box("dark", [0, 0.36, s * 0.55], [L, 0.2, 0.14], {
      at: 0.05,
      from: [-2, 0, 0],
    });
  for (const i of range(9))
    k.box("dark", [-L / 2 + 0.2 + i * 0.75, 0.48, 0], [0.09, 0.1, W], {
      at: 0.2 + i * 0.03,
      from: [0, 1, 0],
    });
  k.box("blue", [0, y0, 0], [L, 0.06, W], { at: 1, from: [0, 1.6, 0] });
  for (const s of [-1, 1])
    k.box("blue", [0, y0 + H / 2, (s * W) / 2], [L, H, 0.06], {
      at: 1.2,
      from: [0, 0, s * 2],
    });
  k.box("blue", [L / 2, y0 + H / 2, 0], [0.06, H, W], {
    at: 1.4,
    from: [2, 0, 0],
  });
  for (const s of [-1, 1]) {
    k.box(
      "blue",
      [-L / 2, y0 + H / 2, s * W * 0.25],
      [0.06, H - 0.04, W / 2 - 0.03],
      { at: 1.5, from: [-2, 0, 0] },
    );
    for (const i of range(8))
      k.box(
        "navy",
        [-L / 2 + 0.35 + i * 0.815, y0 + H / 2, s * (W / 2 + 0.08)],
        [0.13, H, 0.11],
        { at: 2 + i * 0.04, from: [0, 0, s * 1.3] },
      );
    k.box("navy", [0, y0 + H, s * (W / 2 + 0.04)], [L + 0.16, 0.15, 0.2], {
      at: 2.4,
      from: [0, 1, 0],
    });
    for (const z of [0.25, 0.95])
      k.bar(
        "zinc",
        [-L / 2 - 0.08, y0 + 0.08, s * z],
        [-L / 2 - 0.08, y0 + H - 0.08, s * z],
        0.05,
        { at: 2.5, from: [-1, 0, 0] },
        true,
      );
    for (const x of [-L / 2 + 0.5, L / 2 - 0.5])
      k.cyl(
        "dark",
        [x, 0.17, s * 0.82],
        0.34,
        0.24,
        { at: 3, from: [0, 0, s * 1.4] },
        [Math.PI / 2, 0, 0],
      );
    k.bar(
      "zinc",
      [L / 2 + 0.1, 0.4, s * 0.6],
      [L / 2 + 0.1, y0 + H * 0.62, s * 0.18],
      0.11,
      { at: 3.2, from: [1.5, 0, 0] },
    );
  }
  for (const y of [y0, y0 + H])
    k.box("navy", [L / 2 + 0.05, y, 0], [0.14, 0.14, W + 0.26], {
      at: 2.4,
      from: [1, 0, 0],
    });
  k.bar(
    "zinc",
    [L / 2 + 0.24, y0 + H * 0.64, -0.24],
    [L / 2 + 0.24, y0 + H * 0.64, 0.24],
    0.1,
    { at: 3.4, from: [1.5, 0, 0] },
    true,
  );
  return k.finish({ from: [7.4, 4.8, 8], to: [0, 1.05, 0] });
}

function depuradora() {
  const k = kit();
  const R = 5,
    H = 2;
  const wall = () =>
    new T.MeshStandardMaterial({
      color: 0xc3c9cd,
      roughness: 0.95,
      side: T.DoubleSide,
    });
  for (const r of [R, R - 0.35])
    k.mesh(new T.CylinderGeometry(r, r, H, 96, 1, true), wall()).position.y =
      H / 2;
  const rim = k.mesh(new T.RingGeometry(R - 0.35, R, 96), wall());
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = H;
  const water = k.mesh(
    new T.CylinderGeometry(R - 0.36, R - 0.36, 1.45, 96),
    new T.MeshStandardMaterial({
      color: 0x1f7fa8,
      roughness: 0.12,
      metalness: 0.25,
    }),
  );
  water.position.y = 0.73;
  k.cyl("concrete", [0, 1, 0], 0.9, 2.05, { at: -1 });
  const y = H + 0.18,
    end = R + 0.4;
  for (const s of [-1, 1])
    k.box("inox", [end / 2, y - 0.08, s * 0.5], [end, 0.24, 0.09], {
      at: 1,
      dur: 0.6,
      from: [0, 2.5, 0],
    });
  for (const i of range(30))
    k.box("zinc", [0.1 + i * 0.18, y + 0.05, 0], [0.13, 0.04, 0.94], {
      at: 1.25 + i * 0.012,
      from: [0, 1.5, 0],
    });
  k.cyl("inox", [0, y + 0.02, 0], 1.7, 0.1, { at: 1.4, from: [0, 1.5, 0] });
  k.cyl("blue", [0, y + 0.42, 0], 0.55, 0.7, { at: 1.6, from: [0, 1.5, 0] });
  for (const s of [-1, 1]) {
    for (const i of range(6))
      k.bar(
        "inox",
        [0.75 + i * 0.9, y, s * 0.52],
        [0.75 + i * 0.9, y + 1, s * 0.52],
        0.055,
        { at: 2 + i * 0.05, from: [0, 1.2, 0] },
        true,
      );
    for (const h of [0.5, 1])
      k.bar(
        "inox",
        [0.75, y + h, s * 0.52],
        [5.25, y + h, s * 0.52],
        0.06,
        { at: 2.4, from: [0, 1, 0] },
        true,
      );
  }
  for (const a of [2.2, 2.75, 3.3]) {
    const c = Math.cos(a),
      s = Math.sin(a),
      p = (r: number, h: number): V => [c * r, h, s * r];
    const move = { at: 3 + (a - 2.2) * 0.25, from: [c * 2, 1, s * 2] as V };
    k.bar("inox", p(R + 0.4, 0.15), p(R + 0.4, H + 0.55), 0.26, move, true);
    k.bar("inox", p(R + 0.4, H + 0.5), p(R - 0.85, H + 0.5), 0.26, move, true);
    k.bar("inox", p(R - 0.85, H + 0.55), p(R - 0.85, 0.9), 0.26, move, true);
    k.bar("inox", p(R + 0.4, 0.75), p(R + 0.4, 0.83), 0.44, move, true);
  }
  return k.finish({ from: [-2, 10, 15], to: [0, 1.1, 0] });
}

function laser() {
  const k = kit();
  const th = 0.09;
  const plate = new T.Shape();
  plate.moveTo(-3, -2).lineTo(3, -2).lineTo(3, 2).lineTo(-3, 2).lineTo(-3, -2);
  // Placa de anclaje con esquinas redondeadas, hueco central y cuatro taladros
  const outline = () => {
    const s = new T.Path(),
      a = 1.45,
      r = 0.35;
    s.moveTo(-a + r, -a);
    s.lineTo(a - r, -a).absarc(a - r, -a + r, r, -Math.PI / 2, 0, false);
    s.lineTo(a, a - r).absarc(a - r, a - r, r, 0, Math.PI / 2, false);
    s.lineTo(-a + r, a).absarc(-a + r, a - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(-a, -a + r).absarc(
      -a + r,
      -a + r,
      r,
      Math.PI,
      Math.PI * 1.5,
      false,
    );
    return s;
  };
  const circle = (x: number, y: number, r: number) => {
    const c = new T.Path();
    c.absarc(x, y, r, 0, Math.PI * 2, false);
    return c;
  };
  const holes = [
    ...[
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([x, y]) => circle(x, y, 0.2)),
    circle(0, 0, 0.62),
  ];
  plate.holes.push(new T.Path(outline().getPoints(16)));
  const piece = new T.Shape(outline().getPoints(16));
  piece.holes.push(...holes);
  const opts = { depth: th, bevelEnabled: false, curveSegments: 40 };
  const metal = () => steel(0xc8d3dc, 0.7, 0.35);
  const slugs = holes.map((h) =>
    k.mesh(new T.ExtrudeGeometry(new T.Shape(h.getPoints(40)), opts), metal()),
  );
  const sheet = k.mesh(new T.ExtrudeGeometry(plate, opts), metal());
  const part = k.mesh(new T.ExtrudeGeometry(piece, opts), metal());
  const partMat = part.material as T.MeshStandardMaterial;
  [sheet, part, ...slugs].forEach((m) => {
    m.rotation.x = -Math.PI / 2;
    m.position.y = 1;
  });
  for (const i of range(13))
    k.box("dark", [-3 + i * 0.5, 0.72, 0], [0.05, 0.5, 4], { at: -1 });
  for (const s of [-1, 1]) {
    k.box("navy", [0, 0.45, s * 2.15], [6.7, 0.9, 0.16], { at: -1 });
    k.box("navy", [s * 3.3, 0.45, 0], [0.16, 0.9, 4.4], { at: -1 });
    k.box("dark", [0, 0.98, s * 2.3], [6.9, 0.14, 0.14], { at: -1 });
  }
  // Recorrido: taladros, hueco y contorno
  const routes = [...holes, outline()].map((h) => h.getSpacedPoints(90));
  const pts = routes
    .flat()
    .map((q) => new T.Vector3(q.x, 1 + th + 0.012, -q.y));
  const lineGeo = new T.BufferGeometry().setFromPoints(
    routes
      .flatMap((r) => r.slice(1).flatMap((q, i) => [r[i], q]))
      .map((q) => new T.Vector3(q.x, 1 + th + 0.012, -q.y)),
  );
  const cut = new T.LineSegments(
    lineGeo,
    new T.LineBasicMaterial({ color: 0xff7a1a }),
  );
  const gantry = new T.Group(),
    head = new T.Group();
  const body = new T.Mesh(new T.BoxGeometry(0.42, 0.85, 0.42), k.mats.blue);
  body.position.y = 1.95;
  const cone = new T.Mesh(
    new T.CylinderGeometry(0.17, 0.045, 0.34, 24),
    k.mats.inox,
  );
  cone.position.y = 1.36;
  const beam = new T.Mesh(
    new T.CylinderGeometry(0.014, 0.014, 0.16, 8),
    new T.MeshBasicMaterial({ color: 0xffd9a0 }),
  );
  beam.position.y = 1.14;
  const glow = new T.PointLight(0xff8a2a, 0, 3);
  glow.position.y = 1.25;
  head.add(body, cone, beam, glow);
  const bridge = new T.Mesh(new T.BoxGeometry(0.5, 0.36, 5.1), k.mats.white);
  bridge.position.set(-0.42, 2.1, 0);
  gantry.add(bridge);
  for (const s of [-1, 1]) {
    const leg = new T.Mesh(new T.BoxGeometry(0.5, 1.2, 0.2), k.mats.white);
    leg.position.set(-0.42, 1.5, s * 2.45);
    gantry.add(leg);
  }
  gantry.traverse((o) => (o.castShadow = true));
  k.group.add(gantry, head, cut);
  return k.finish({ from: [6.4, 6.4, 8.4], to: [0, 1, 0] }, (p, time) => {
    const u = clamp((p - 1) / 0.95),
      i = Math.min(pts.length - 1, Math.floor(u * (pts.length - 1)));
    const parked = p <= 1 || p >= 2,
      away = ease((p - 2) / 0.35),
      arrive = ease((p - 0.4) / 0.6);
    const q = pts[i],
      x =
        p < 1
          ? T.MathUtils.lerp(-2.7, q.x, arrive)
          : T.MathUtils.lerp(q.x, -2.7, away);
    head.position.set(x, 0, p < 1 ? q.z * arrive : q.z * (1 - away));
    gantry.position.x = x;
    beam.visible = !parked;
    glow.intensity = parked ? 0 : 7 + Math.sin(time * 40) * 2;
    lineGeo.setDrawRange(
      0,
      Math.floor(u * (lineGeo.attributes.position.count / 2)) * 2,
    );
    cut.visible = p < 2.05;
    const lift = ease((p - 2.15) / 0.7);
    part.position.y = 1 + lift * 1.15;
    part.rotation.x = -Math.PI / 2 + lift * 0.5;
    partMat.color.set(0xc8d3dc).lerp(new T.Color(0x0f6fb4), lift);
    slugs.forEach((s) => {
      s.position.y = 1 - ease((p - 2) / 0.3) * 0.45;
    });
  });
}

function plegado() {
  const k = kit();
  const L = 5;
  // Matriz con canal en V
  const v = new T.Shape();
  v.moveTo(-0.75, 0)
    .lineTo(0.75, 0)
    .lineTo(0.75, 1)
    .lineTo(0.5, 1)
    .lineTo(0, 0.42)
    .lineTo(-0.5, 1)
    .lineTo(-0.75, 1)
    .lineTo(-0.75, 0);
  const die = k.mesh(
    new T.ExtrudeGeometry(v, { depth: L + 0.4, bevelEnabled: false }),
    steel(0x0a3159, 0.45),
  );
  die.position.set(0, 0.35, -L / 2 - 0.2);
  k.box("dark", [0, 0.17, 0], [2.6, 0.35, L + 1], { at: -1 });
  const u = new T.Shape();
  u.moveTo(0, 0)
    .lineTo(0.34, 0.5)
    .lineTo(0.34, 1.5)
    .lineTo(-0.34, 1.5)
    .lineTo(-0.34, 0.5)
    .lineTo(0, 0);
  const punch = new T.Group();
  const blade = k.mesh(
    new T.ExtrudeGeometry(u, { depth: L + 0.4, bevelEnabled: false }),
    steel(0x3a4651, 0.7),
  );
  blade.position.z = -L / 2 - 0.2;
  const ram = k.mesh(
    new T.BoxGeometry(0.95, 1.05, L + 1),
    steel(0x0f6fb4, 0.35),
  );
  ram.position.y = 2;
  punch.add(blade, ram);
  k.group.add(punch);
  const th = 0.07,
    w = 1.7;
  const wing = (s: number) => {
    const g = new T.Group();
    const m = k.mesh(new T.BoxGeometry(w, th, L), steel(0xd3dde5, 0.75, 0.3));
    m.position.set((s * w) / 2, 0, 0);
    g.add(m);
    k.group.add(g);
    return g;
  };
  const right = wing(1),
    left = wing(-1);
  const sheet = new T.Group();
  sheet.add(right, left);
  k.group.add(sheet);
  return k.finish({ from: [8.2, 5, 9.2], to: [0, 1.75, 0] }, (p) => {
    const slide = 1 - ease(p / 0.7),
      bend = clamp((p - 1) / 0.75),
      a = (bend * bend * (3 - 2 * bend) * Math.PI) / 4;
    const out = ease((p - 2.1) / 0.7);
    // El vértice baja lo que marca el apoyo en los bordes de la matriz
    const y = 1.35 + th / 2 - 0.5 * Math.tan(a);
    sheet.position.set(slide * 3.2 + out * 1.5, y + out * 0.55, 0);
    sheet.rotation.z = -out * 0.35;
    right.rotation.z = a;
    left.rotation.z = -a;
    const down = p < 1 ? 1.1 * (1 - ease((p - 0.6) / 0.4)) : 0;
    punch.position.y =
      p < 1 ? 1.42 + down + 0.02 : y + th / 2 + ease((p - 2) / 0.35) * 1.5;
  });
}

function torno() {
  const k = kit();
  const spin = new T.Group();
  spin.position.y = 1.6;
  k.group.add(spin);
  const turn = (d1: number, len: number, mat: T.Material, d2 = d1) => {
    const m = k.mesh(new T.CylinderGeometry(d1 / 2, d2 / 2, len, 64), mat);
    m.rotation.z = Math.PI / 2;
    spin.add(m);
    return m;
  };
  const chuck = turn(2.5, 0.8, steel(0x5a6873, 0.75, 0.35));
  chuck.position.x = -2.6;
  const back = turn(1.7, 0.5, steel(0x3a4651, 0.7));
  back.position.x = -3.2;
  for (const i of range(3)) {
    const g = new T.Group();
    const jaw = k.mesh(
      new T.BoxGeometry(0.75, 0.62, 0.46),
      steel(0x2b353e, 0.7),
    );
    jaw.position.set(-1.95, 0.84, 0);
    g.add(jaw);
    g.rotation.x = (i * Math.PI * 2) / 3;
    spin.add(g);
  }
  const x0 = -2.2,
    x1 = 2.6,
    stop = -0.9,
    D = 1.1,
    d = 0.78;
  const raw = turn(D, 1, steel(0x6d7880, 0.5, 0.65)),
    done = turn(d, 1, steel(0xe6edf2, 0.9, 0.18));
  const groove = turn(d + 0.004, 0.24, steel(0x2b353e, 0.6)),
    core = turn(0.52, 0.24, steel(0xe6edf2, 0.9, 0.18));
  groove.visible = false;
  // Cabezal y bancada
  k.box("white", [-4.1, 1.5, 0], [1.4, 2.9, 2.7], { at: -1 });
  k.box("navy", [-4.1, 0.25, 0], [1.46, 0.5, 2.76], { at: -1 });
  for (const s of [-1, 1])
    k.box("zinc", [0.6, 0.15, s * 0.65], [8, 0.3, 0.35], { at: -1 });
  const tool = new T.Group();
  const block = (
    w: number,
    h: number,
    l: number,
    x: number,
    y: number,
    z: number,
    m: T.Material,
  ) => {
    const b = k.mesh(new T.BoxGeometry(w, h, l), m);
    b.position.set(x, y, z);
    tool.add(b);
  };
  block(1.5, 0.35, 2.2, 0.2, 0.48, 1.2, k.mats.navy);
  block(0.95, 0.75, 0.95, 0.2, 1.02, 1.75, k.mats.blue);
  block(0.22, 0.2, 1.3, 0, 1.55, 1.13, k.mats.dark);
  const tip = k.mesh(
    new T.ConeGeometry(0.13, 0.26, 4),
    steel(0xd9a62e, 0.7, 0.3),
  );
  tip.rotation.x = -Math.PI / 2;
  tip.position.set(0, 1.58, 0.42);
  tool.add(tip);
  k.group.add(tool);
  // Viruta
  class Curl extends T.Curve<T.Vector3> {
    constructor() {
      super();
    }
    getPoint(t: number, o = new T.Vector3()) {
      return o.set(
        0.1 + t * 0.35 + Math.cos(t * 34) * 0.09,
        Math.sin(t * 34) * 0.09 - t * t * 1.1,
        t * 0.35,
      );
    }
  }
  const chip = k.mesh(
    new T.TubeGeometry(new Curl(), 160, 0.014, 6),
    steel(0xdce5ec, 0.9, 0.25),
  );
  chip.position.set(0, 1.62, 0.42);
  tool.add(chip);
  const span = (m: T.Mesh, a: number, b: number) => {
    m.visible = b - a > 0.001;
    m.scale.y = Math.max(0.001, b - a);
    m.position.x = (a + b) / 2;
  };
  const g0 = 0.6;
  return k.finish({ from: [4.6, 4.4, 8.6], to: [-0.7, 1.35, 0] }, (p, time) => {
    spin.rotation.x = p > 0.5 ? time * 9 : 0;
    const enter = 1 - ease(p / 0.5),
      cutX = T.MathUtils.lerp(x1, stop, clamp((p - 1) / 0.9));
    span(raw, x0 + enter * 4, cutX + enter * 4);
    span(done, cutX, x1);
    const third = ease((p - 2) / 0.3),
      depth = clamp((p - 2.35) / 0.4),
      leave = ease((p - 2.8) / 0.2);
    const x =
      p < 1
        ? T.MathUtils.lerp(3.6, x1, ease((p - 0.6) / 0.4))
        : T.MathUtils.lerp(cutX, g0, third);
    const z =
      p < 1
        ? 0
        : p < 2
          ? 0
          : Math.sin(third * Math.PI) * 0.5 -
            depth * 0.13 * (1 - leave) +
            leave * 0.8;
    tool.position.set(x, 0, z);
    chip.visible = (p > 1.03 && p < 1.9) || (p > 2.4 && p < 2.75);
    chip.rotation.x = time * 5;
    core.position.x = groove.position.x = g0;
    core.visible = false;
    groove.visible = depth > 0.05;
    groove.scale.set(1, 1, 1);
  });
}

const builders: Record<ModelName, () => Scene3D> = {
  nave,
  union,
  marquesina,
  escalera,
  contenedor,
  depuradora,
  laser,
  plegado,
  torno,
};
export const build = (name: ModelName) => builders[name]();
