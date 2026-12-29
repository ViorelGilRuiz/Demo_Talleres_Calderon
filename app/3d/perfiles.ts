// Formas de taller en metros: perfiles, chapas, tornillería, tubos y cordones.
import * as T from "three";
import {
  mergeGeometries,
  toCreasedNormals,
} from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type P2 = [x: number, y: number, r?: number];
export type P3 = [number, number, number];
export type Hole = [x: number, y: number, d: number];
type Geo = T.BufferGeometry;

/** Normales suaves en los radios y coordenadas de textura en metros reales. */
function finish(geo: Geo, crease = 0.6): Geo {
  const g = toCreasedNormals(geo, crease);
  const p = g.attributes.position,
    n = g.attributes.normal,
    uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(n.getX(i)),
      y = Math.abs(n.getY(i)),
      z = Math.abs(n.getZ(i));
    const cap = z > x && z > y;
    uv[i * 2] = cap ? p.getX(i) : p.getZ(i);
    uv[i * 2 + 1] = cap || y > x ? (cap ? p.getY(i) : p.getX(i)) : p.getY(i);
  }
  g.setAttribute("uv", new T.BufferAttribute(uv, 2));
  return g;
}
/** Polígono con un radio opcional en cada esquina. */
export function poly<S extends T.Path>(points: P2[], shape: S): S {
  const n = points.length;
  points.forEach(([x, y, r = 0], i) => {
    const a = points[(i + n - 1) % n],
      b = points[(i + 1) % n];
    const cut = (q: P2) => {
      const d = Math.hypot(q[0] - x, q[1] - y),
        k = Math.min(r, d * 0.49) / d;
      return [x + (q[0] - x) * k, y + (q[1] - y) * k] as const;
    };
    const s = r ? cut(a) : ([x, y] as const);
    if (i) shape.lineTo(...s);
    else shape.moveTo(...s);
    if (r) shape.quadraticCurveTo(x, y, ...cut(b));
  });
  shape.closePath();
  return shape;
}
const outline = (points: P2[]) => poly(points, new T.Shape());
const rect = (w: number, h: number, r = 0): P2[] => [
  [-w / 2, -h / 2, r],
  [w / 2, -h / 2, r],
  [w / 2, h / 2, r],
  [-w / 2, h / 2, r],
];
/** Banda de espesor t a partir de su línea media: chapas plegadas y greca. */
export function ribbon(line: [number, number][], t: number): T.Shape {
  const side = (s: number) =>
    line.map(([x, y], i): P2 => {
      const a = line[Math.max(0, i - 1)],
        b = line[Math.min(line.length - 1, i + 1)];
      const u = new T.Vector2(x - a[0], y - a[1]).normalize(),
        v = new T.Vector2(b[0] - x, b[1] - y).normalize();
      if (!u.length()) u.copy(v);
      if (!v.length()) v.copy(u);
      const m = u.clone().add(v).normalize(),
        k = t / 2 / Math.max(0.35, m.dot(u));
      return [x - m.y * k * s, y + m.x * k * s];
    });
  return outline([...side(-1), ...side(1).reverse()]);
}

/** Secciones: el alto va en Y, el ancho en X. */
export const section = {
  /** Perfil IPE, HEA o HEB con el acuerdo entre alma y alas. */
  I: (h: number, b: number, tw: number, tf: number, r: number) => {
    const y = h / 2,
      x = b / 2,
      w = tw / 2,
      e = tf * 0.12;
    return outline([
      [-x, -y, e],
      [x, -y, e],
      [x, -y + tf, e],
      [w, -y + tf, r],
      [w, y - tf, r],
      [x, y - tf, e],
      [x, y, e],
      [-x, y, e],
      [-x, y - tf, e],
      [-w, y - tf, r],
      [-w, -y + tf, r],
      [-x, -y + tf, e],
    ]);
  },
  /** Canal UPN: el alma queda en x = 0 y las alas miran a +X. */
  U: (h: number, b: number, tw: number, tf: number, r = tf) => {
    const y = h / 2;
    return outline([
      [0, -y, tw * 0.15],
      [b, -y, tf * 0.15],
      [b, -y + tf * 0.8, tf * 0.5],
      [tw, -y + tf, r],
      [tw, y - tf, r],
      [b, y - tf * 0.8, tf * 0.5],
      [b, y, tf * 0.15],
      [0, y, tw * 0.15],
    ]);
  },
  L: (a: number, b: number, t: number) =>
    outline([
      [0, 0, t * 0.15],
      [b, 0, t * 0.15],
      [b, t, t * 0.6],
      [t, t, t],
      [t, a, t * 0.6],
      [0, a, t * 0.15],
    ]),
  tube: (w: number, h: number, t: number) => {
    const s = outline(rect(w, h, t * 2));
    s.holes.push(poly(rect(w - 2 * t, h - 2 * t, t), new T.Path()));
    return s;
  },
  Z: (h: number, b: number, lip: number, t: number) =>
    ribbon(
      [
        [-b, h / 2 - lip],
        [-b, h / 2],
        [0, h / 2],
        [0, -h / 2],
        [b, -h / 2],
        [b, -h / 2 + lip],
      ],
      t,
    ),
  C: (h: number, b: number, lip: number, t: number) =>
    ribbon(
      [
        [b, h / 2 - lip],
        [b, h / 2],
        [0, h / 2],
        [0, -h / 2],
        [b, -h / 2],
        [b, -h / 2 + lip],
      ],
      t,
    ),
  /** Chapa de greca trapezoidal, con la onda hacia +Y. */
  greca: (w: number, ribs: number, h: number, t: number) => {
    const p = w / ribs,
      line: [number, number][] = [[-w / 2, 0]];
    for (let i = 0; i < ribs; i++) {
      const c = -w / 2 + (i + 0.5) * p;
      line.push(
        [c - p * 0.24, 0],
        [c - p * 0.13, h],
        [c + p * 0.13, h],
        [c + p * 0.24, 0],
      );
    }
    line.push([w / 2, 0]);
    return ribbon(line, t);
  },
  bar: (w: number, h: number, r = Math.min(w, h) * 0.12) =>
    outline(rect(w, h, r)),
  pipe: (d: number, t = 0) => {
    const s = new T.Shape();
    s.absarc(0, 0, d / 2, 0, Math.PI * 2, false);
    if (t) {
      const h = new T.Path();
      h.absarc(0, 0, d / 2 - t, 0, Math.PI * 2, true);
      s.holes.push(h);
    }
    return s;
  },
};
/** Extruye una sección centrada en Z, con las aristas de corte matadas. */
export function extrude(shape: T.Shape, len: number, bevel = 0, seg = 4): Geo {
  const g = new T.ExtrudeGeometry(shape, {
    depth: len - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 1,
    curveSegments: seg,
  });
  g.translate(0, 0, -len / 2 + bevel);
  return finish(g);
}
const drill = (shape: T.Shape, holes: Hole[]) => {
  for (const [x, y, d] of holes) {
    const h = new T.Path();
    h.absarc(x, y, d / 2, 0, Math.PI * 2, true);
    shape.holes.push(h);
  }
  return shape;
};
/** Chapa en el plano XY, espesor en Z. */
export const plate = (
  w: number,
  h: number,
  t: number,
  { r = 0, holes = [] as Hole[], bevel = Math.min(0.002, t * 0.12) } = {},
) => extrude(drill(outline(rect(w, h, r)), holes), t, bevel, 10);
export const cut = (
  points: P2[],
  t: number,
  holes: Hole[] = [],
  bevel = Math.min(0.002, t * 0.12),
) => extrude(drill(outline(points), holes), t, bevel, 10);
/** Bloque mecanizado con las aristas redondeadas. */
export const block = (
  w: number,
  h: number,
  l: number,
  r = Math.min(w, h, l) * 0.06,
) => extrude(outline(rect(w, h, r)), l, r * 0.7, 4);

const hexagon = (af: number) =>
  outline(
    [...Array(6).keys()].map((i): P2 => {
      const a = (i * Math.PI) / 3 + Math.PI / 6,
        r = af / Math.sqrt(3);
      return [Math.cos(a) * r, Math.sin(a) * r];
    }),
  );
/** Pieza de revolución alrededor de Z. Perfil: [radio, z]. */
export function lathe(profile: [number, number][], seg = 40, crease = 0.5) {
  const g = new T.LatheGeometry(
    profile.map(([r, z]) => new T.Vector2(r, z)),
    seg,
  );
  g.rotateX(Math.PI / 2);
  // Lathe gira en sentido contrario según el perfil: las caras miran afuera
  const out = finish(g, crease);
  const p = out.attributes.position,
    uv = out.attributes.uv;
  for (let i = 0; i < p.count; i++)
    if (Math.abs(out.attributes.normal.getZ(i)) < 0.7)
      uv.setXY(
        i,
        p.getZ(i),
        Math.atan2(p.getY(i), p.getX(i)) * Math.hypot(p.getX(i), p.getY(i)),
      );
  return out;
}
const thread = (d: number, z0: number, z1: number, pitch = d * 0.13) => {
  const n = Math.max(1, Math.round((z1 - z0) / pitch)),
    out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const z = z0 + (i * (z1 - z0)) / n;
    out.push([d * 0.43, z]);
    if (i < n) out.push([d * 0.5, z + (z1 - z0) / n / 2]);
  }
  return out;
};
/** Tornillo hexagonal: apoya la cabeza en z = 0 y la caña baja hacia -Z. */
export function bolt(d: number, len: number, fine = false): Geo {
  const k = d * 0.64,
    head = extrude(hexagon(d * 1.55), k, d * 0.07, 2);
  head.translate(0, 0, k / 2);
  const body: [number, number][] = [
    [0, -len],
    [d * 0.4, -len],
    ...(fine
      ? thread(d, -len + d * 0.06, -len * 0.45)
      : ([[d * 0.5, -len + d * 0.1]] as [number, number][])),
    [d * 0.5, -len * 0.45 + 0.0001],
    [d * 0.5, 0.0005],
  ];
  return mergeGeometries([head, lathe(body, fine ? 24 : 10)])!;
}
/** Varilla roscada vertical en Z. */
export const stud = (d: number, len: number, fine = false, pitch?: number) =>
  lathe(
    [
      [0, -len / 2],
      ...(fine
        ? thread(d, -len / 2, len / 2, pitch)
        : ([
            [d / 2, -len / 2],
            [d / 2, len / 2],
          ] as [number, number][])),
      [0, len / 2],
    ],
    fine ? 24 : 10,
  );
/** Tuerca apoyada en z = 0. */
export function nut(d: number): Geo {
  const s = hexagon(d * 1.55),
    h = new T.Path();
  h.absarc(0, 0, d * 0.44, 0, Math.PI * 2, true);
  s.holes.push(h);
  const g = extrude(s, d * 0.85, d * 0.07, 6);
  g.translate(0, 0, d * 0.425);
  return g;
}
export function washer(d: number): Geo {
  const g = extrude(section.pipe(d * 1.9, d * 0.42), d * 0.16, d * 0.03, 12);
  g.translate(0, 0, d * 0.08);
  return g;
}
/** Tubo o barra redonda a lo largo de una línea, con curvas de radio dado. */
export function sweep(points: P3[], d: number, bend = 0, seg = 16): Geo {
  const v = points.map((p) => new T.Vector3(...p)),
    line: T.Vector3[] = [v[0]];
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i - 1].clone().sub(v[i]),
      b = v[i + 1].clone().sub(v[i]);
    const angle = a.angleTo(b),
      t = Math.min(
        bend / Math.tan(angle / 2),
        a.length() * 0.499,
        b.length() * 0.499,
      );
    if (bend <= 0 || Math.PI - angle < 0.02) {
      line.push(v[i]);
      continue;
    }
    a.normalize();
    b.normalize();
    const r = t * Math.tan(angle / 2),
      c = a
        .clone()
        .add(b)
        .normalize()
        .multiplyScalar(r / Math.sin(angle / 2))
        .add(v[i]);
    const s = v[i].clone().addScaledVector(a, t).sub(c),
      axis = a.clone().cross(b).normalize().negate(),
      total = Math.PI - angle,
      n = Math.max(3, Math.ceil(total / 0.2));
    for (let j = 0; j <= n; j++)
      line.push(
        s
          .clone()
          .applyAxisAngle(axis, (total * j) / n)
          .add(c),
      );
  }
  line.push(v[v.length - 1]);
  const pos: number[] = [],
    nor: number[] = [],
    uv: number[] = [],
    index: number[] = [];
  const dir = (i: number) =>
    line[Math.min(line.length - 1, i + 1)]
      .clone()
      .sub(line[Math.max(0, i - 1)])
      .normalize();
  let u = dir(0),
    side = new T.Vector3(0, 1, 0);
  if (Math.abs(u.y) > 0.9) side.set(1, 0, 0);
  side = side.cross(u).normalize();
  let run = 0;
  line.forEach((p, i) => {
    const next = dir(i);
    side.applyQuaternion(new T.Quaternion().setFromUnitVectors(u, next));
    u = next;
    const up = u.clone().cross(side);
    if (i) run += p.distanceTo(line[i - 1]);
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * Math.PI * 2,
        n = side
          .clone()
          .multiplyScalar(Math.cos(a))
          .addScaledVector(up, Math.sin(a));
      pos.push(
        ...p
          .clone()
          .addScaledVector(n, d / 2)
          .toArray(),
      );
      nor.push(...n.toArray());
      uv.push(run, (a * d) / 2);
      if (i && j < seg) {
        const q = i * (seg + 1) + j,
          o = q - seg - 1;
        index.push(o, o + 1, q, o + 1, q + 1, q);
      }
    }
  });
  // Tapas
  for (const [i, s] of [
    [0, -1],
    [line.length - 1, 1],
  ]) {
    const base = pos.length / 3,
      n = dir(i).multiplyScalar(s);
    pos.push(...line[i].toArray());
    nor.push(...n.toArray());
    uv.push(0, 0);
    for (let j = 0; j <= seg; j++) {
      const o = (i * (seg + 1) + j) * 3;
      pos.push(pos[o], pos[o + 1], pos[o + 2]);
      nor.push(...n.toArray());
      uv.push(0, 0);
      if (j)
        index.push(
          base,
          s > 0 ? base + j : base + j + 1,
          s > 0 ? base + j + 1 : base + j,
        );
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  return g.toNonIndexed();
}
/** Cordón de soldadura en ángulo: la esquina queda en el eje Z, hacia +X +Y. */
export function weld(len: number, s: number): Geo {
  // Aguas del cordón: suaves y siempre con cinco cortes por onda
  const waves = Math.min(70, Math.max(1, Math.round(len / (s * 0.9)))),
    n = waves * 5,
    m = 5,
    pos: number[] = [],
    index: number[] = [];
  for (let i = 0; i <= n; i++) {
    const z = -len / 2 + (i * len) / n,
      k = s * (0.97 + 0.035 * Math.cos((i * Math.PI * 2) / 5));
    for (let j = 0; j <= m; j++) {
      const a = (j / m) * (Math.PI / 2),
        c = Math.cos(a),
        q = Math.sin(a),
        r = (k / (c + q)) * 1.13;
      pos.push(c * r, q * r, z);
      if (i && j < m) {
        const b = i * (m + 1) + j,
          o = b - m - 1;
        index.push(o, o + 1, b, o + 1, b + 1, b);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute(
    "uv",
    new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2),
  );
  g.setIndex(index);
  g.computeVertexNormals();
  return g.toNonIndexed();
}
/** Rejilla electrosoldada (tramex): pletinas portantes y varillas cruzadas. */
export function grating(w: number, l: number, h = 0.03, step = 0.034): Geo {
  const parts: Geo[] = [],
    add = (
      a: number,
      b: number,
      c: number,
      x: number,
      y: number,
      z: number,
    ) => {
      const g = new T.BoxGeometry(a, b, c);
      g.translate(x, y, z);
      parts.push(g.toNonIndexed());
    };
  const n = Math.round(l / step),
    m = Math.max(2, Math.round(w / 0.076));
  for (let i = 0; i <= n; i++) {
    const end = i === 0 || i === n;
    add(w, h, end ? 0.005 : 0.003, 0, -h / 2, -l / 2 + (i * l) / n);
  }
  for (let i = 0; i <= m; i++) {
    const end = i === 0 || i === m;
    add(
      end ? 0.005 : 0.005,
      end ? h : 0.006,
      l,
      -w / 2 + (i * w) / m,
      end ? -h / 2 : -0.003,
      0,
    );
  }
  const g = finish(mergeGeometries(parts)!);
  // Demasiadas aristas para la vista técnica
  g.userData.edge = 95;
  return g;
}
export const merge = (list: Geo[]) => mergeGeometries(list)!;
/** Ejión: angular corto que sujeta la correa a la viga. */
export const section_L = () =>
  extrude(section.L(0.16, 0.08, 0.008), 0.12, 0.001);
/** Corta en ángulo los extremos de un perfil: k es la pendiente del corte. */
export function miter(g: Geo, len: number, a: number, b: number): Geo {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    if (Math.abs(z) > len * 0.45) p.setZ(i, z + p.getY(i) * (z < 0 ? a : b));
  }
  return finish(g);
}
export const cutShape = (points: P2[]) => poly(points, new T.Shape());
