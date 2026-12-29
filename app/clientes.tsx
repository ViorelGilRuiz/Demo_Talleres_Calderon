"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, Pause, Play } from "lucide-react";
import { clients, projects } from "./data";

export function ClientBanner() {
  const [stopped, stop] = useState(false);
  const row = (copy: number) => (
    <ul key={copy} aria-hidden={copy > 0 || undefined}>
      {[...clients, ...clients].map((name, i) => (
        <li key={i} aria-hidden={i >= clients.length || undefined}>
          {name}
        </li>
      ))}
    </ul>
  );
  return (
    <section className="banner" aria-label="Clientes de Talleres Calderón">
      <div className="bannerHead pad">
        <h2>Han confiado en nuestro taller</h2>
        <button
          aria-label={stopped ? "Mover el banner" : "Detener el banner"}
          onClick={() => stop(!stopped)}
        >
          {stopped ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>
      <div className="clientTrack" data-stopped={stopped}>
        {[0, 1].map(row)}
      </div>
    </section>
  );
}

// Posición real de cada municipio, proyectada en kilómetros desde el taller.
const home = { lat: 41.5916, lon: -1.2698 };
const km = (lat: number, lon: number) => ({
  x: (lon - home.lon) * 111.32 * Math.cos((41.6 * Math.PI) / 180),
  y: (home.lat - lat) * 111.32,
});
const places = [
  {
    name: "Épila",
    lat: 41.6,
    lon: -1.28,
    works: ["edar-epila", "guarderia-de-epila"],
    dx: 0,
    dy: -5,
    anchor: "middle",
  },
  {
    name: "Calatorao",
    lat: 41.522,
    lon: -1.346,
    works: ["estacion-bp-calatorao"],
    dx: -4,
    dy: 1.5,
    anchor: "end",
  },
  {
    name: "Cariñena",
    lat: 41.338,
    lon: -1.226,
    works: ["edar-carinena"],
    dx: 0,
    dy: 8,
    anchor: "middle",
  },
  {
    name: "Zaragoza",
    lat: 41.6488,
    lon: -0.8891,
    works: ["porche-en-zaragoza"],
    dx: 4.5,
    dy: -2,
    anchor: "start",
  },
  {
    name: "Ejea de los Caballeros",
    lat: 42.126,
    lon: -1.137,
    works: ["edar-ejea"],
    dx: 4.5,
    dy: 1.5,
    anchor: "start",
  },
  {
    name: "Horta de Sant Joan",
    lat: 40.955,
    lon: 0.316,
    works: ["edar-horta-de-san-joan"],
    dx: 10,
    dy: 8,
    anchor: "end",
  },
] as const;
const ebro = [
  [42.06, -1.6],
  [41.92, -1.42],
  [41.77, -1.12],
  [41.655, -0.88],
  [41.5, -0.68],
  [41.42, -0.49],
  [41.29, -0.3],
  [41.24, -0.04],
  [41.37, 0.3],
  [41.23, 0.55],
]
  .map(([a, b]) => km(a, b))
  .map((p, i) => (i ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1))
  .join(" ");

export function WorksMap() {
  const [active, pick] = useState(0);
  const place = places[active];
  return (
    <section className="pad works" id="localizaciones">
      <div>
        <div className="tag">Localizaciones</div>
        <h2>Dónde hemos trabajado</h2>
        <p>
          Fabricamos en Épila y montamos en obra. Elige un municipio para ver
          los trabajos de nuestro archivo.
        </p>
        <div className="placeList">
          {places.map((p, i) => (
            <button
              key={p.name}
              aria-pressed={i === active}
              onClick={() => pick(i)}
            >
              {p.name}
            </button>
          ))}
        </div>
        <div className="placeWorks" aria-live="polite">
          <h3>
            <MapPin size={20} /> {place.name}
          </h3>
          {place.works.map((slug) => {
            const work = projects.find((p) => p.slug === "trabajos/" + slug)!;
            return (
              <Link key={slug} href={"/" + work.slug}>
                {work.title} <ArrowUpRight size={18} />
              </Link>
            );
          })}
        </div>
      </div>
      <svg
        viewBox="-44 -76 192 168"
        role="img"
        aria-label="Mapa esquemático de los trabajos: Épila, Calatorao, Cariñena, Zaragoza, Ejea de los Caballeros y Horta de Sant Joan"
      >
        {[50, 100, 150].map((r) => (
          <g key={r}>
            <circle r={r} className="ring" />
            <text
              className="ringText"
              x={r * 0.94}
              y={-r * 0.342}
              textAnchor="middle"
            >
              {r} km
            </text>
          </g>
        ))}
        <path d={ebro} className="river" />
        <text className="riverText" x="66" y="33">
          Ebro
        </text>
        {places.map((p, i) => {
          const { x, y } = km(p.lat, p.lon);
          return (
            <g
              key={p.name}
              className="place"
              data-active={i === active}
              onClick={() => pick(i)}
            >
              {i > 0 && <line x1="0" y1="0" x2={x} y2={y} />}
              <circle cx={x} cy={y} r="7" className="hit" />
              <circle cx={x} cy={y} r={i ? 2 : 2.8} className="dot" />
              <text x={x + p.dx} y={y + p.dy} textAnchor={p.anchor}>
                {p.name}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
