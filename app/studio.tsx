"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ArrowRight, Plus, Minus } from "lucide-react";
import { services, photo, caption } from "./data";
const areas = [
  [
    "Puentes grúa",
    "3 puentes grúa",
    "Mueven perfiles y estructuras completas entre las zonas del taller y la carga de camiones.",
    40,
  ],
  [
    "Corte y plegado",
    "Láser y CNC",
    "Cortamos y plegamos la chapa a partir del dibujo de cada pieza.",
    37,
  ],
  [
    "Mecanizado",
    "Torno y fresa",
    "El torno da forma a piezas de revolución. La fresadora permite trabajar planos, ranuras y perfiles.",
    34,
  ],
  [
    "Soldadura",
    "Acero, inoxidable y aluminio",
    "Montamos y soldamos los conjuntos en banco antes de llevarlos a obra.",
    38,
  ],
] as const;
export function Workshop() {
  const [index, pick] = useState(0);
  return (
    <section className="hall pad">
      <div>
        <div className="tag">Capacidad industrial</div>
        <h2>3.300 m² de taller</h2>
        <p>Cada pieza pasa del plano al camión sin salir de Épila.</p>
      </div>
      <figure className="zone">
        <Image
          key={index}
          src={photo(areas[index][3])}
          unoptimized
          alt={areas[index][0] + " en el taller de Épila"}
          width={1280}
          height={720}
        />
      </figure>
      <div className="areaList">
        {areas.map(([name, value, copy], i) => (
          <div key={name}>
            <button aria-expanded={index === i} onClick={() => pick(i)}>
              {name}
              {index === i ? <Minus /> : <Plus />}
            </button>
            {index === i && (
              <div className="explain">
                <b>{value}</b>
                <p>{copy}</p>
              </div>
            )}
          </div>
        ))}
        <Link className="more" href="/medios-productivos">
          Ver toda la maquinaria ↗
        </Link>
      </div>
    </section>
  );
}
export function Studio() {
  const [active, select] = useState(0);
  const item = services[active];
  return (
    <section className="studio pad dark">
      <div className="tag">Servicios</div>
      <h2>Todo el trabajo del metal</h2>
      <div className="selector">
        <div className="picker">
          {services.map((p, i) => (
            <button
              aria-pressed={i === active}
              key={p.slug}
              onClick={() => select(i)}
            >
              <small>0{i + 1}</small>
              {p.title}
              <ArrowRight />
            </button>
          ))}
        </div>
        <div className="preview" aria-live="polite">
          <div key={active}>
            <Image
              src={photo(item.image)}
              unoptimized
              alt=""
              width={760}
              height={504}
            />
            <small>{caption(item.image)}</small>
            <h3>{item.title}</h3>
            <p>{item.text.split(". ")[0].replace(/\.$/, "")}.</p>
            <Link className="see" href={"/" + item.slug}>
              Ver servicio <ArrowUpRight />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
const highlights = [
  ["Estructuras metálicas", "Naves industriales", "estructuras", 31],
  ["Acero inoxidable", "Escaleras y barandillas", "inoxidable", 32],
  ["Depuradoras de agua", "Tuberías y equipos", "depuradoras", 33],
] as const;
export function Selected() {
  return (
    <section className="selected pad">
      <div className="tag">Trabajos realizados</div>
      <div className="spread">
        <h2>Hecho en Épila, montado en obra</h2>
        <Link className="see" href="/trabajos">
          Ver todos los trabajos <ArrowUpRight />
        </Link>
      </div>
      <div className="mosaic">
        {highlights.map(([kind, title, slug, image]) => (
          <Link href={"/servicios/" + slug} key={slug}>
            <Image fill unoptimized src={photo(image)} alt="" />
            <div>
              <small>{kind}</small>
              <h3>{title}</h3>
            </div>
            <ArrowUpRight />
          </Link>
        ))}
      </div>
    </section>
  );
}
