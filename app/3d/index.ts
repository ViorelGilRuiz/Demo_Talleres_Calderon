import type { ModelName } from "../pasos";
import type { Scene3D } from "./kit";
import type { Lab } from "./materiales";
import { contenedor } from "./contenedor";
import { depuradora } from "./depuradora";
import { escalera } from "./escalera";
import { laser } from "./laser";
import { marquesina } from "./marquesina";
import { nave } from "./nave";
import { plegado } from "./plegado";
import { torno } from "./torno";
import { union } from "./union";

const builders: Record<ModelName, (lab: Lab) => Scene3D> = {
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
export const build = (name: ModelName, lab: Lab) => builders[name](lab);
