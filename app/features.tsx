"use client";
import { Sound } from "./sound";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Pause,
  Play,
  Factory,
  HardHat,
  House,
  Phone,
  Mail,
  MapPin,
  Ruler,
  Layers,
  Paintbrush,
  Construction,
  DraftingCompass,
  Cog,
  ScanLine,
} from "lucide-react";
import { photo, news, services, projects, contact, pages } from "./data";
import { Cards, Cinema, Quote } from "./ui";
import { Workshop } from "./studio";

const editions: Record<
  string,
  [string, string, string, string, number, string?]
> = {
  calidad: [
    "La precisión",
    "empieza en el plano.",
    "Definimos las medidas en plano, elegimos el acero y preparamos el acabado que protegerá cada pieza.",
    "Ver el proceso",
    25,
  ],
  servicios: [
    "Del acero",
    "a la obra.",
    "Estructuras, calderería y mecanizados. Ocho especialidades para fabricar una pieza o levantar una nave completa.",
    "Explorar servicios",
    -1,
  ],
  "medios-productivos": [
    "Capacidad",
    "industrial.",
    "En los 1.150 m² del taller de Épila cortamos, plegamos y mecanizamos el acero antes del montaje.",
    "Visitar el taller",
    26,
  ],
  clientes: [
    "Cada obra,",
    "un equipo.",
    "Trabajamos con industrias, constructoras y particulares. Elige tu sector y descubre cómo preparar tu proyecto.",
    "Elegir sector",
    27,
  ],
  trabajos: [
    "Acero",
    "en obra.",
    "Del primer pórtico a la cubierta. Sigue el montaje en 3D y descubre nuestras obras de estructura y carpintería metálica.",
    "Abrir galería",
    28,
    "nave",
  ],
  contacto: [
    "Hablemos",
    "de tu proyecto.",
    "Cuéntanos qué pieza o estructura necesitas. Si ya tienes un croquis, envíalo al equipo de Épila por correo.",
    "Ver contacto",
    23,
  ],
  novedades: [
    "Historias",
    "del taller.",
    "Una selección del archivo de Talleres Calderón. Cinco publicaciones sobre fabricación y montaje entre 2012 y 2016.",
    "Leer el archivo",
    4,
  ],
};

function Film({ name }: { name: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [moving, set] = useState(false);
  const stopped = useRef(false);
  useEffect(() => {
    const v = ref.current!,
      mq = matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      if (mq.matches || stopped.current) v.pause();
      else v.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) v.pause();
      else update();
    });
    observer.observe(v);
    mq.addEventListener("change", update);
    return () => {
      observer.disconnect();
      mq.removeEventListener("change", update);
    };
  }, []);
  return (
    <div className="filmArt">
      <video
        muted
        playsInline
        loop
        ref={ref}
        onPlay={() => set(true)}
        onPause={() => set(false)}
        preload="none"
        poster={
          name === "nave"
            ? "/videos/preview/estructura.jpg"
            : "/videos/" + name + ".jpg"
        }
        aria-label={
          name === "nave"
            ? "Montaje de una nave en 3D"
            : "Ejemplo externo de mecanizado"
        }
      >
        <source
          src={
            (name === "nave"
              ? "/videos/preview/estructura-musica"
              : "/videos/" + name) + ".mp4"
          }
          type="video/mp4"
        />
        <source
          src={
            (name === "nave"
              ? "/videos/preview/estructura-musica"
              : "/videos/" + name) + ".webm"
          }
          type="video/webm"
        />
      </video>
      {name === "nave" && <Sound video={ref} />}
      <button
        className="round"
        aria-label={moving ? "Pausar animación" : "Reproducir animación"}
        onClick={() => {
          const v = ref.current!;
          if (v.paused) v.play().catch(() => {});
          else v.pause();
        }}
      >
        {moving ? <Pause /> : <Play />}
      </button>
    </div>
  );
}
function Mast({ slug }: { slug: string }) {
  const [a, b, copy, action, img, film] = editions[slug];
  return (
    <div className={"mast pad dark " + slug}>
      <div className="leadCopy">
        <div className="tag">
          <Link href="/">Inicio</Link> /{" "}
          {pages.find((p) => p.slug === slug)?.title}
        </div>
        <h1>
          <span>{a}</span>
          <span>{b}</span>
        </h1>
        <p>{copy}</p>
        <a className="downLink" href="#contenido">
          <ArrowDown />
          {action}
        </a>
      </div>
      <figure>
        {film ? (
          <Film name={film} />
        ) : (
          <Image src={photo(img)} alt="" fill unoptimized priority />
        )}
        <figcaption>{film ? "Montaje en 3D" : "Imagen ilustrativa"}</figcaption>
      </figure>
    </div>
  );
}
const checks = [
  [
    "Diseño y planos",
    "AutoCAD · Inventor · CYPE",
    "Estudiamos la geometría y los puntos de unión antes de fabricar. Los dibujos en dos y tres dimensiones permiten revisar cómo encajan las piezas.",
    23,
    DraftingCompass,
  ],
  [
    "Materiales",
    "Selección del acero",
    "Solicitamos a los proveedores certificados de calidad de los materiales. El tipo de pieza y el entorno de uso orientan la elección del metal.",
    28,
    Layers,
  ],
  [
    "Fabricación",
    "Corte · Plegado · Soldadura",
    "A partir del plano, cortamos y conformamos los perfiles y las chapas. El mecanizado y la soldadura preparan las uniones para el montaje.",
    -1,
    Ruler,
  ],
  [
    "Protección",
    "Imprimación y acabado",
    "La imprimación protege la superficie. En función de la exposición y del uso, estudiamos también el galvanizado o el esmalte al horno.",
    1,
    Paintbrush,
  ],
] as const;
function Quality() {
  const [i, pick] = useState(0);
  return (
    <>
      <section className="pad process">
        <div className="sectionTitle">
          <div className="tag">Calidad</div>
          <h2>Cuatro decisiones de taller</h2>
        </div>
        <div className="processGrid">
          <figure key={i}>
            <Image fill unoptimized src={photo(checks[i][3])} alt="" />
            <figcaption>Imagen ilustrativa · 0{i + 1} / 04</figcaption>
          </figure>
          <div>
            {checks.map(([name, sub, copy, , Icon], j) => (
              <div key={name} className="qrow">
                <button onClick={() => pick(j)} aria-expanded={j === i}>
                  <Icon />
                  <span>{name}</span>
                  <small>0{j + 1}</small>
                </button>
                {j === i && (
                  <div className="answer">
                    <b>{sub}</b>
                    <p>{copy}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="pad machineBand dark">
        <div>
          <div className="tag">Trabajo de precisión</div>
          <h2>El detalle del corte</h2>
          <p>
            En el torno, la pieza gira sobre su eje. La herramienta avanza y
            retira material hasta darle la forma deseada.
          </p>
          <Link className="see" href="/servicios/mecanizados">
            Ver mecanizados <ArrowUpRight />
          </Link>
        </div>
        <div>
          <Film name="0" />
          <small>
            Muestra externa sin sonido ·{" "}
            <a href="https://commons.wikimedia.org/wiki/File:CNC_lathe.webm">
              Vandurit inserti
            </a>{" "}
            ·{" "}
            <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>
          </small>
        </div>
      </section>
    </>
  );
}
function Catalog() {
  return (
    <>
      <section className="pad specialties">
        <div className="sectionTitle">
          <div className="tag">Servicios</div>
          <h2>Capacidades del taller</h2>
          <p>
            Selecciona una especialidad para ver procesos y trabajos
            relacionados.
          </p>
        </div>
        <div className="serviceDeck">
          {services.map((p, i) => (
            <Link key={p.slug} href={"/" + p.slug}>
              <Image
                fill
                unoptimized
                src={photo([28, -1, 7, 1, 0, 2, 26, 3][i])}
                alt=""
              />
              <span className="deckNo">0{i + 1}</span>
              <div>
                <h3>{p.title}</h3>
                <p>
                  {
                    [
                      "Fabricación y montaje de naves y escaleras",
                      "Chapa, curvado y uniones soldadas",
                      "Piezas en torno y fresa",
                      "Puertas, balcones y divisiones",
                      "Barandillas, rótulos y piezas a medida",
                      "Protección de fachadas y cubiertas",
                      "Intervenciones en instalaciones",
                      "Elementos metálicos para depuradoras",
                    ][i]
                  }
                </p>
              </div>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
        <small className="fine">
          Imágenes ilustrativas de las especialidades.
        </small>
      </section>
      <section className="pad machineBand dark">
        <div>
          <div className="tag">Construcciones metálicas</div>
          <h2>Así se levanta una nave</h2>
          <p>
            Desde los pilares hasta el cierre de la cubierta. Sigue el orden de
            montaje en esta recreación tridimensional.
          </p>
          <Link className="see" href="/servicios/estructuras">
            Ver estructuras <ArrowUpRight />
          </Link>
        </div>
        <Film name="nave" />
      </section>
    </>
  );
}
const equipment = [
  [
    Construction,
    "Movimiento de cargas",
    "Puentes grúa de 5 y 2,5 toneladas. Acceso para tráileres y vehículos especiales.",
  ],
  [
    ScanLine,
    "Corte y conformado",
    "Cizalla y plegadora CNC, sierras de cinta y curvadoras para chapa, tubos y perfiles.",
  ],
  [
    Cog,
    "Mecanizado y unión",
    "Torno, fresa, prensa, taladros de columna y base magnética. Soldadura automática y TIG.",
  ],
  [
    Paintbrush,
    "Pintura y secado",
    "Una zona de 200 m² con aspiración para preparar y proteger las superficies.",
  ],
] as const;
function Means() {
  return (
    <>
      <div className="pad capacity">
        {[
          ["1.150 m²", "Superficie del taller"],
          ["5 t", "Puente grúa principal"],
          ["2,5 t", "Segundo puente grúa"],
          ["200 m²", "Pintura y secado"],
        ].map(([n, s]) => (
          <div key={n}>
            <strong>{n}</strong>
            {s}
          </div>
        ))}
      </div>
      <Workshop />
      <section className="pad machines">
        <div className="sectionTitle">
          <div className="tag">Maquinaria</div>
          <h2>De la chapa al acabado</h2>
        </div>
        <div>
          {equipment.map(([Icon, title, copy]) => (
            <article key={title}>
              <Icon />
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <Cinema />
    </>
  );
}
const sectors = [
  [
    Factory,
    "Industria",
    "Mantener la producción en marcha",
    "Mecanizamos piezas, realizamos trabajos de mantenimiento y fabricamos elementos para instalaciones industriales.",
    "Indica la función de la pieza, el material y las ventanas de parada de la línea.",
    26,
    16,
  ],
  [
    HardHat,
    "Construcción",
    "Coordinar el montaje en obra",
    "Fabricamos estructuras, marquesinas y cerramientos, desde la preparación de perfiles hasta el ensamblaje en obra.",
    "Comparte planos, cotas y condiciones de acceso para los medios de elevación.",
    28,
    14,
  ],
  [
    House,
    "Particulares",
    "Resolver cada espacio a medida",
    "Escaleras, barandillas, puertas y separaciones adaptadas al espacio disponible.",
    "Un croquis con medidas y una foto del hueco ayudan a elegir la solución.",
    1,
    3,
  ],
] as const;
function Customers() {
  const [i, pick] = useState(0);
  const [, , title, copy, tip, img, example] = sectors[i];
  return (
    <section className="pad sectors">
      <div className="sectionTitle">
        <div className="tag">Clientes</div>
        <h2>¿Qué necesitas construir?</h2>
      </div>
      <div className="sectorTabs">
        {sectors.map(([Icon, name], j) => (
          <button key={name} aria-pressed={i === j} onClick={() => pick(j)}>
            <Icon />
            {name}
          </button>
        ))}
      </div>
      <div className="sectorCard" aria-live="polite" key={i}>
        <figure>
          <Image fill unoptimized src={photo(img)} alt="" />
          <figcaption>Imagen ilustrativa</figcaption>
        </figure>
        <div>
          <h3>{title}</h3>
          <p>{copy}</p>
          <div className="advice">
            <b>Para preparar la consulta</b>
            <p>{tip}</p>
          </div>
          <Link className="see" href={"/" + projects[example].slug}>
            {projects[example].title}
            <ArrowUpRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
function Portfolio() {
  return (
    <section className="pad portfolio">
      <div className="sectionTitle">
        <div className="tag">Trabajos realizados</div>
        <h2>Archivo de proyectos</h2>
      </div>
      <Cards filter list={projects} />
    </section>
  );
}
function Desk() {
  return (
    <section className="pad desk inquiry">
      <div className="contactPanel dark">
        <div className="tag">Contacto</div>
        <h2>El taller de Épila</h2>
        <a href="tel:+34976603870">
          <Phone />
          <div>
            <small>Teléfono</small>
            {contact[0]}
          </div>
        </a>
        <a href={"mailto:" + contact[1]}>
          <Mail />
          <div>
            <small>Correo electrónico</small>
            {contact[1]}
          </div>
        </a>
        <a href="#ubicacion">
          <MapPin />
          <div>
            <small>Ver ubicación</small>Polígono Valdemuel
            <br />
            Av. Opel España, nave 5<br />
            50290 Épila, Zaragoza
          </div>
        </a>
        <p>Otro número de contacto · 976 603 712</p>
      </div>
      <Quote />
    </section>
  );
}
function Stories() {
  const [year, set] = useState("Todas");
  return (
    <section className="pad dispatch">
      <div className="sectionTitle">
        <div className="tag">Novedades</div>
        <h2>El archivo de Calderón</h2>
      </div>
      <div className="filters">
        {["Todas", "2016", "2012"].map((y) => (
          <button key={y} aria-pressed={year === y} onClick={() => set(y)}>
            {y}
          </button>
        ))}
      </div>
      <div key={year} className="stories">
        {news.map((n, i) => {
          const [date, title] = n.title.split(" · ");
          if (year !== "Todas" && !date.endsWith(year)) return null;
          return (
            <article key={date + title}>
              <figure>
                <Image
                  src={photo([0, 6, 21, 18, 3][i])}
                  alt=""
                  fill
                  unoptimized
                />
                <figcaption>Imagen ilustrativa</figcaption>
              </figure>
              <div>
                <time dateTime={date.split(".").reverse().join("-")}>
                  {date}
                </time>
                <h3>{title}</h3>
                <p>
                  {
                    [
                      "Barandillas metálicas de protección y decoración en acero inoxidable.",
                      "Una instalación de almacenaje para Jacquet Ibérica.",
                      "Un equipo de acero inoxidable con dos bombas, cadenas y funcionamiento automático o manual.",
                      "Una marquesina metálica para la terraza de recreo de la guardería de Épila.",
                      "Trabajos para una estación depuradora de aguas residuales en Tarragona.",
                    ][i]
                  }
                </p>
                <a className="see" href={n.url}>
                  Publicación original <ArrowUpRight />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
export function Feature({ slug }: { slug: string }) {
  const View = (
    {
      calidad: Quality,
      servicios: Catalog,
      "medios-productivos": Means,
      clientes: Customers,
      trabajos: Portfolio,
      contacto: Desk,
      novedades: Stories,
    } as Record<string, () => React.ReactNode>
  )[slug];
  return (
    <div className="feature">
      <Mast slug={slug} />
      <div id="contenido">
        <View />
      </div>
    </div>
  );
}
