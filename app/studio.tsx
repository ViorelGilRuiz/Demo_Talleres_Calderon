"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ArrowRight, Plus, Minus } from "lucide-react";
import { services, photo, projects } from "./data";
const areas = [
  [
    "Puentes grúa",
    "5 y 2,5 t",
    "Dos puentes grúa desplazan los perfiles y las estructuras entre las distintas zonas del taller.",
    50,
    24,
  ],
  [
    "Mecanizado",
    "Torno y fresa",
    "El torno da forma a piezas de revolución. La fresadora permite trabajar planos, ranuras y perfiles.",
    30,
    61,
  ],
  [
    "Pintura y secado",
    "200 m²",
    "Un espacio con sistema de aspiración para la fase de pintura y secado de las piezas.",
    79,
    51,
  ],
] as const;
export function Workshop() {
  const [index, pick] = useState(0);
  return (
    <section className="hall pad">
      <div>
        <div className="tag">Medios productivos</div>
        <h2>Dentro del taller</h2>
        <p>Explora las zonas de trabajo de una nave de 1.150 m².</p>
      </div>
      <figure>
        <div className="model">
          <Image
            src="/images/hall.webp"
            unoptimized
            alt="Esquema ilustrativo de una nave industrial"
            width={1536}
            height={1024}
          />
          {areas.map(([name, , , x, y], i) => (
            <button
              key={i}
              style={{ left: x + "%", top: y + "%" }}
              aria-label={"Explorar " + name}
              aria-pressed={i === index}
              onClick={() => pick(i)}
            >
              0{i + 1}
            </button>
          ))}
        </div>
        <figcaption>
          Ilustración conceptual. La distribución real del taller puede variar.
        </figcaption>
      </figure>
      <div className="areaList">
        {areas.map(([name, value, copy], i) => (
          <div key={i}>
            <button aria-expanded={index === i} onClick={() => pick(i)}>
              <small>0{i + 1}</small>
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
      <div className="tag">Especialidades</div>
      <h2>Cómo trabajamos el metal</h2>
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
            <small>Imagen ilustrativa</small>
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
export function Selected() {
  return (
    <section className="selected pad">
      <div className="tag">Trabajos realizados</div>
      <div className="spread">
        <h2>Obras destacadas</h2>
        <Link className="see" href="/trabajos">
          Explorar el archivo <ArrowUpRight />
        </Link>
      </div>
      <div className="mosaic">
        {projects.slice(0, 3).map((p) => (
          <Link href={"/" + p.slug} key={p.slug}>
            <Image fill unoptimized src={photo(p.image)} alt="" />
            <div>
              <small>{p.category}</small>
              <h3>{p.title}</h3>
            </div>
            <ArrowUpRight />
          </Link>
        ))}
      </div>
      <small>
        Imágenes ilustrativas. Cada ficha enlaza con la publicación original.
      </small>
    </section>
  );
}
