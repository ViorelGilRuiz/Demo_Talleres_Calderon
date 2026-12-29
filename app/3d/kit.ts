// Monta un modelo pieza a pieza: cada una sabe cuándo llega, por dónde y cómo se separa.
import * as T from "three";
import * as F from "./perfiles";
import type { Lab, Mat } from "./materiales";

export type V = F.P3;
export type Move = {
  /** Fase en la que entra; negativo si está desde el principio */
  at: number;
  dur?: number;
  /** Desplazamiento de llegada: primero se recorre `from` y al final `over` */
  from?: V;
  over?: V;
  /** Vueltas que da al roscarse */
  turns?: number;
  /** Separación en la vista explosionada */
  boom?: V;
};
type Part = {
  pos: T.Vector3;
  quat: T.Quaternion;
  from: T.Vector3;
  over: T.Vector3;
  boom: T.Vector3;
  at: number;
  dur: number;
  turns: number;
};
export type Shot = { from: V; to: V };
/** Pieza señalada; su explicación está en puntos.ts, en el mismo orden. */
export type Tip = { at: V; step: number };
export type Scene3D = {
  group: T.Group;
  view: Shot;
  /** Encuadre propio de una fase */
  shots: Record<number, Shot>;
  tips: Tip[];
  /** Altura del suelo */
  ground: number;
  update: (p: number, boom: number, time: number) => void;
  mode: (technical: boolean) => void;
  /** Puntos extremos del modelo terminado, para encuadrarlo */
  outline: (boom: number) => T.Vector3[];
  dispose: () => void;
};
export type Extra = {
  view: Shot;
  shots?: Scene3D["shots"];
  tips?: Tip[];
  ground?: number;
  tick?: (p: number, boom: number, time: number) => void;
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = T.MathUtils.lerp;
/** Arranca y frena con suavidad. */
export const ease = (x: number) => {
  const t = clamp(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const range = (n: number) => [...Array(n).keys()];
export const spread = (a: number, b: number, n: number) =>
  range(n).map((i) => (n > 1 ? a + ((b - a) * i) / (n - 1) : (a + b) / 2));

export function kit(lab: Lab) {
  const group = new T.Group();
  const shapes = new Map<string, T.BufferGeometry>();
  const bins = new Map<
    string,
    { geo: T.BufferGeometry; mat: Mat; into: T.Object3D; parts: Part[] }
  >();
  const loose: {
    mesh: T.Mesh<T.BufferGeometry, T.Material>;
    mat: Mat;
    lines?: T.LineSegments;
  }[] = [];
  /** Guarda cada forma una sola vez. */
  const shape = (key: string, make: () => T.BufferGeometry) => {
    let g = shapes.get(key);
    if (!g) shapes.set(key, (g = make()));
    return g;
  };
  let into: T.Object3D = group;
  /** Lo que se añada dentro queda en un conjunto móvil. */
  const rig = (fill: () => void, parent = into) => {
    const before = into,
      g = new T.Group();
    parent.add(g);
    into = g;
    fill();
    into = before;
    return g;
  };
  const put = (
    geo: T.BufferGeometry,
    mat: Mat,
    pos: V,
    move: Move = { at: -1 },
    rot: V | T.Quaternion = [0, 0, 0],
  ) => {
    const key = `${into.id}|${geo.uuid}|${mat}`;
    if (!bins.has(key)) bins.set(key, { geo, mat, into, parts: [] });
    bins.get(key)!.parts.push({
      pos: new T.Vector3(...pos),
      quat:
        rot instanceof T.Quaternion
          ? rot
          : new T.Quaternion().setFromEuler(new T.Euler(...rot)),
      from: new T.Vector3(...(move.from ?? [0, 0, 0])),
      over: new T.Vector3(...(move.over ?? [0, 0, 0])),
      boom: new T.Vector3(...(move.boom ?? [0, 0, 0])),
      at: move.at,
      dur: move.dur ?? 0.5,
      turns: move.turns ?? 0,
    });
  };
  /** Orientación con Z en la dirección dada e Y lo más cerca posible de `up`. */
  const aim = (dir: V, up: V = [0, 1, 0]) => {
    const z = new T.Vector3(...dir).normalize(),
      x = new T.Vector3(...up).cross(z);
    if (x.lengthSq() < 1e-8)
      x.set(1, 0, 0).cross(z).lengthSq() < 1e-8 && x.set(0, 0, 1);
    x.normalize();
    const y = z.clone().cross(x);
    return new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().makeBasis(x, y, z),
    );
  };
  /** Perfil entre dos puntos. `up` marca hacia dónde mira el alto de la sección. */
  const beam = (
    key: string,
    sec: () => T.Shape,
    mat: Mat,
    a: V,
    b: V,
    move?: Move,
    up: V = [0, 1, 0],
    bevel = 0,
    seg = 3,
  ) => {
    const d: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      len = Math.round(Math.hypot(...d) * 1000) / 1000;
    put(
      shape(`${key}|${len}`, () => {
        const g = F.extrude(sec(), len, bevel, seg);
        // En la vista técnica la greca se dibuja solo por su contorno
        if (key === "greca") g.userData.edge = 75;
        return g;
      }),
      mat,
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      move,
      aim(d, up),
    );
  };
  const block = (mat: Mat, pos: V, size: V, move?: Move, rot?: V, r?: number) =>
    put(
      shape(`block|${size}|${r}`, () => F.block(...size, r)),
      mat,
      pos,
      move,
      rot,
    );
  /** Cordón en la esquina entre dos caras: `x` e `y` apuntan hacia el hueco. */
  const weld = (
    a: V,
    b: V,
    x: V,
    y: V,
    size: number,
    move?: Move,
    mat: Mat = "weld",
  ) => {
    const z = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      len = Math.round(z.length() * 1000) / 1000;
    z.normalize();
    const X = new T.Vector3(...x),
      Y = new T.Vector3(...y);
    if (X.clone().cross(Y).dot(z) < 0) z.negate();
    put(
      shape(`weld|${len}|${size}`, () => F.weld(len, size)),
      mat,
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      move,
      new T.Quaternion().setFromRotationMatrix(
        new T.Matrix4().makeBasis(X, Y, z),
      ),
    );
  };
  /** Tornillo completo que atraviesa `grip` en la dirección contraria a `dir`. */
  const bolted = (
    d: number,
    grip: number,
    pos: V,
    dir: V,
    move: Move,
    fine = false,
    nutAt = move.at + 0.25,
  ) => {
    const q = aim(dir, Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]),
      out = (k: number): V => [dir[0] * k, dir[1] * k, dir[2] * k],
      at = (k: number): V => [
        pos[0] + dir[0] * k,
        pos[1] + dir[1] * k,
        pos[2] + dir[2] * k,
      ];
    const far = d * 9,
      w = d * 0.16;
    const b = { ...move, from: out(far), boom: move.boom ?? out(far * 0.9) };
    const base = move.boom ?? [0, 0, 0];
    const plus = (k: number): V => [
      base[0] + dir[0] * k,
      base[1] + dir[1] * k,
      base[2] + dir[2] * k,
    ];
    if (move.boom) b.boom = plus(far * 0.6);
    put(
      shape(`bolt|${d}|${grip}|${fine}`, () => F.bolt(d, grip + d * 1.7, fine)),
      "zinc",
      at(w),
      b,
      q,
    );
    put(
      shape(`washer|${d}`, () => F.washer(d)),
      "zinc",
      pos,
      { ...b, boom: move.boom ? plus(far * 0.35) : out(far * 0.55) },
      q,
    );
    const back = aim(out(-1), Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]);
    const n: Move = {
      at: nutAt,
      dur: move.dur ?? 0.5,
      from: out(-d * 6),
      boom: move.boom ? plus(-far * 0.6) : out(-far * 0.7),
    };
    put(
      shape(`washer|${d}`, () => F.washer(d)),
      "zinc",
      at(-grip),
      { ...n, boom: move.boom ? plus(-far * 0.35) : out(-far * 0.45) },
      back,
    );
    put(
      shape(`nut|${d}`, () => F.nut(d)),
      "zinc",
      at(-grip - w),
      { ...n, turns: 3 },
      back,
    );
  };
  /** Malla suelta con geometría propia, para lo que cambia de forma o se corta. */
  const mesh = (geo: T.BufferGeometry, mat: Mat, edges = 25) => {
    geo.setAttribute(
      "aGone",
      new T.BufferAttribute(new Float32Array(geo.attributes.position.count), 1),
    );
    const m = new T.Mesh<T.BufferGeometry, T.Material>(geo, lab.list[mat]);
    m.castShadow = m.receiveShadow = true;
    into.add(m);
    const item: (typeof loose)[number] = { mesh: m, mat };
    if (edges) {
      const e = new T.EdgesGeometry(geo, edges);
      e.setAttribute(
        "aGone",
        new T.BufferAttribute(new Float32Array(e.attributes.position.count), 1),
      );
      item.lines = new T.LineSegments(e, lab.line);
      item.lines.visible = false;
      m.add(item.lines);
    }
    loose.push(item);
    return m;
  };

  function finish({
    view,
    shots = {},
    tips = [],
    ground = 0,
    tick,
  }: Extra): Scene3D {
    const made = [...bins.values()].map(({ geo, mat, into: at, parts }) => {
      const g = new T.BufferGeometry();
      for (const key of ["position", "normal", "uv"])
        g.setAttribute(key, geo.attributes[key]);
      const gone = new T.InstancedBufferAttribute(
        new Float32Array(parts.length),
        1,
      );
      g.setAttribute("aGone", gone);
      const inst = new T.InstancedMesh<T.BufferGeometry, T.Material>(
        g,
        lab.list[mat],
        parts.length,
      );
      inst.castShadow = mat !== "clear" && mat !== "water";
      inst.receiveShadow = true;
      inst.customDepthMaterial = lab.depth;
      inst.frustumCulled = false;
      at.add(inst);
      return {
        inst,
        parts,
        mat,
        gone,
        geo,
        done: NaN,
        first: Math.min(...parts.map((x) => x.at)),
        last: Math.max(...parts.map((x) => x.at + x.dur)),
        lines: undefined as T.LineSegments | undefined,
      };
    });
    const m = new T.Matrix4(),
      v = new T.Vector3(),
      one = new T.Vector3(1, 1, 1),
      q = new T.Quaternion(),
      spin = new T.Quaternion(),
      Z = new T.Vector3(0, 0, 1);
    const update: Scene3D["update"] = (p, boom, time) => {
      for (const bin of made) {
        // Lo que no ha cambiado desde el último dibujo no se recalcula
        const key = Math.min(bin.last, Math.max(bin.first, p)) + boom * 1000;
        if (key === bin.done) continue;
        bin.done = key;
        let n = 0;
        for (const part of bin.parts) {
          const raw = part.at < 0 ? 1 : (p - part.at) / part.dur;
          if (raw <= 0) continue;
          const a = 1 - ease(raw / 0.7),
            b = 1 - ease((raw - 0.3) / 0.7);
          v.copy(part.pos)
            .addScaledVector(part.from, a)
            .addScaledVector(part.over, b)
            .addScaledVector(part.boom, boom);
          q.copy(part.quat);
          if (part.turns)
            q.multiply(spin.setFromAxisAngle(Z, b * part.turns * Math.PI * 2));
          bin.gone.array[n] = clamp(1 - raw / 0.22);
          bin.inst.setMatrixAt(n++, m.compose(v, q, one));
        }
        bin.inst.count = n;
        bin.inst.visible = n > 0;
        bin.inst.instanceMatrix.needsUpdate = true;
        bin.gone.needsUpdate = true;
        if (bin.lines) (bin.lines as unknown as T.InstancedMesh).count = n;
      }
      tick?.(p, boom, time);
    };
    const hulls = new Map<number, T.Vector3[]>();
    return {
      group,
      view,
      shots,
      tips,
      ground,
      update,
      outline(boom) {
        const known = hulls.get(boom);
        if (known) return known;
        update(99, boom, 0);
        group.updateMatrixWorld(true);
        const all: T.Vector3[] = [];
        const corners = (g: T.BufferGeometry, at: T.Matrix4) => {
          if (!g.boundingBox) g.computeBoundingBox();
          const { min, max } = g.boundingBox!;
          for (const x of [min.x, max.x])
            for (const y of [min.y, max.y])
              for (const z of [min.z, max.z])
                all.push(new T.Vector3(x, y, z).applyMatrix4(at));
        };
        const w = new T.Matrix4();
        for (const { inst, geo } of made)
          for (let i = 0; i < inst.count; i++) {
            inst.getMatrixAt(i, w);
            corners(geo, w.premultiply(inst.matrixWorld));
          }
        for (const { mesh: x } of loose)
          if (x.visible) corners(x.geometry, x.matrixWorld);
        // Basta con los puntos más alejados en cada dirección
        const best = new Set<T.Vector3>(),
          d = new T.Vector3();
        for (let i = 0; i < 80; i++) {
          const y = 1 - (2 * (i + 0.5)) / 80,
            r = Math.sqrt(1 - y * y);
          d.set(Math.cos(i * 2.39996) * r, y, Math.sin(i * 2.39996) * r);
          best.add(all.reduce((a, b) => (b.dot(d) > a.dot(d) ? b : a)));
        }
        hulls.set(boom, [...best]);
        return [...best];
      },
      mode(technical) {
        for (const bin of made) {
          bin.inst.receiveShadow = !technical;
          bin.inst.material = (technical ? lab.plain : lab.list)[bin.mat];
          if (technical && !bin.lines) {
            // Aristas repetidas con las mismas matrices que las piezas
            const e = new T.EdgesGeometry(bin.geo, bin.geo.userData.edge ?? 28);
            e.setAttribute("aGone", bin.gone);
            const l = new T.LineSegments(e, lab.line);
            Object.assign(l, {
              isInstancedMesh: true,
              instanceMatrix: bin.inst.instanceMatrix,
              instanceColor: null,
              morphTexture: null,
              count: bin.inst.count,
              frustumCulled: false,
            });
            bin.inst.add(l);
            bin.lines = l;
          }
          if (bin.lines) bin.lines.visible = technical;
        }
        for (const x of loose) {
          x.mesh.material = (technical ? lab.plain : lab.list)[x.mat];
          if (x.lines) x.lines.visible = technical;
        }
      },
      dispose() {
        for (const bin of made) {
          bin.lines?.geometry.dispose();
          bin.inst.geometry.dispose();
          bin.inst.dispose();
        }
        for (const x of loose) {
          x.lines?.geometry.dispose();
          x.mesh.geometry.dispose();
        }
        shapes.forEach((g) => g.dispose());
        // Trazos y destellos propios de un modelo
        const shared = new Set<unknown>([
          lab.line,
          ...Object.values(lab.list),
          ...Object.values(lab.plain),
        ]);
        group.traverse((o) => {
          const own = o as T.Mesh<T.BufferGeometry, T.Material>;
          if (!own.isMesh && !(o as T.LineSegments).isLineSegments) return;
          own.geometry.dispose();
          if (!shared.has(own.material)) own.material.dispose();
        });
        group.clear();
      },
    };
  }
  return {
    group,
    shape,
    rig,
    put,
    aim,
    beam,
    block,
    weld,
    bolted,
    mesh,
    finish,
  };
}
export type Kit = ReturnType<typeof kit>;
