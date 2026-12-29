// Encuadre exacto: la cámara se acerca hasta que el modelo llena la pantalla sin cortarse.
import * as T from "three";
import type { Scene3D, Shot, V } from "./kit";

/** Vistas de plano, siempre por el lado abierto del modelo. */
export const plan = (model: Scene3D, name: string): V => {
  const [x, , z] = facing(model);
  if (name === "planta") return [0, 1, 0.0001 * Math.sign(z)];
  return name === "lado" ? [Math.sign(x), 0.06, 0] : [0, 0.06, Math.sign(z)];
};
/** Ángulo de visión: algo más abierto en pantallas verticales. */
export const lens = (aspect: number) =>
  26 * Math.max(1, Math.pow(1.5 / aspect, 0.5));

export function fit(
  points: T.Vector3[],
  dir: V,
  aspect: number,
  margin = 1.08,
): Shot {
  const back = new T.Vector3(...dir).normalize(),
    right = new T.Vector3(0, 1, 0).cross(back).normalize(),
    up = back.clone().cross(right);
  const ty = Math.tan(T.MathUtils.degToRad(lens(aspect) / 2)) / margin,
    tx = ty * aspect;
  let l = -1e9,
    r = -1e9,
    d = -1e9,
    u = -1e9,
    near = -1e9,
    far = 1e9;
  for (const p of points) {
    const x = p.dot(right),
      y = p.dot(up),
      z = p.dot(back);
    r = Math.max(r, x + tx * z);
    l = Math.max(l, -x + tx * z);
    u = Math.max(u, y + ty * z);
    d = Math.max(d, -y + ty * z);
    near = Math.max(near, z);
    far = Math.min(far, z);
  }
  const reach = Math.max((r + l) / (2 * tx), (u + d) / (2 * ty));
  const eye = right
    .multiplyScalar((r - l) / 2)
    .addScaledVector(up, (u - d) / 2)
    .addScaledVector(back, reach);
  const to = eye.clone().addScaledVector(back, (near + far) / 2 - reach);
  return { from: eye.toArray() as V, to: to.toArray() as V };
}
/** Dirección desde la que se presenta cada modelo. */
export const facing = ({ view }: Scene3D): V =>
  view.from.map((x, i) => x - view.to[i]) as V;
