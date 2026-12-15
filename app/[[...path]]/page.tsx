import { Phone, Mail, MapPin, ShieldCheck, Users } from "lucide-react";
import { Studio, Selected, Workshop } from "../studio";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  all,
  pages,
  services,
  projects,
  news,
  contact,
  photo,
  type Entry,
} from "../data";
import { Cinema, Hero, Cards, Viewer, Quote, CTA } from "../ui";
type Props = { params: Promise<{ path?: string[] }> };
export function generateStaticParams() {
  return all.map((p) => ({ path: p.slug ? p.slug.split("/") : [] }));
}
async function find({ params }: Props) {
  const slug = (await params).path?.join("/") || "";
  return all.find((p) => p.slug === slug) || notFound();
}
export async function generateMetadata(props: Props) {
  const p = await find(props),
    title =
      (p.slug ? p.title : "Construcciones metálicas") + " | Talleres Calderón";
  return {
    title,
    description: p.text,
    openGraph: { title, description: p.text, images: [photo(p.image)] },
  };
}
function Stats() {
  return (
    <div className="stats">
      <div>
        <b>
          +<span data-count="40">40</span>
        </b>
        Años de experiencia
      </div>
      <div>
        <b>
          <span data-count="1150">1150</span> m²
        </b>
        Superficie de taller
      </div>
      <div>
        <b>200 m²</b>Pintura y secado
      </div>
    </div>
  );
}
function Story() {
  return (
    <section id="empresa" className="story pad">
      <div>
        <div className="tag">La empresa</div>
        <h2>Del primer trazo al último ajuste.</h2>
        <p>{pages[1].text}</p>
        <Link className="see" href="/empresa">
          Conoce nuestra historia ↗
        </Link>
      </div>
      <figure>
        <Image
          width={760}
          height={504}
          src={photo(23)}
          unoptimized
          alt="Ilustración de la revisión de planos en el taller"
        />
        <figcaption>Diseño y planificación · Imagen ilustrativa</figcaption>
      </figure>
      <Stats />
    </section>
  );
}
function Location() {
  return (
    <section className="location pad">
      <div>
        <div className="tag">Cómo llegar</div>
        <h2>Visítanos en Épila</h2>
        <p>
          Polígono Industrial Valdemuel
          <br />
          Av. Opel España, nave 5<br />
          50290 Épila, Zaragoza
        </p>
        <a
          className="btn"
          href="https://www.google.com/maps/dir/?api=1&destination=41.59161176413265,-1.269798056773046"
          target="_blank"
          rel="noopener noreferrer"
        >
          Cómo llegar ↗
        </a>
      </div>
      <div className="street">
        <a
          href="https://www.openstreetmap.org/?mlat=41.591612&mlon=-1.269798#map=17/41.591612/-1.269798"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ampliar la ubicación en OpenStreetMap"
        >
          <span>Talleres Calderón</span>
        </a>
        <a href="https://www.openstreetmap.org/copyright">
          © OpenStreetMap contributors
        </a>
      </div>
    </section>
  );
}
function Archive() {
  return (
    <div className="newsList">
      {news.map((n) => {
        const [date, title] = n.title.split(" · ");
        return (
          <a key={n.url} href={n.url}>
            <span>{date}</span>
            <strong>{title}</strong>
            <span aria-hidden="true">↗</span>
          </a>
        );
      })}
    </div>
  );
}
function Details({ p }: { p: Entry }) {
  const index = projects.indexOf(p),
    id = pages.indexOf(p);
  const related = projects.filter(
    (q) =>
      q !== p && (p.category ? q.category === p.category : q.image === p.image),
  );
  return (
    <>
      {[1, 4, 6, 7, -1].includes(id) && (
        <section className="split">
          <div>
            {id === 1 && <Stats />}
            {id === -1 && (
              <div className="tag">
                {p.category ? "Archivo de trabajos" : "Especialidad"}
              </div>
            )}
            {(id === 4
              ? [
                  [
                    "Corte y conformado",
                    "Cizalla y plegadora CNC, sierras de cinta y curvadoras de tubo, chapa y perfiles.",
                  ],
                  [
                    "Mecanizado y unión",
                    "Prensa, torno y fresa. Taladros de columna y de base magnética para estructuras. Soldadura automática y TIG para aluminio e inoxidable.",
                  ],
                  [
                    "Pintura y secado",
                    "200 m² para pintura y secado, con sistema de aspiración.",
                  ],
                ]
              : id === 7
                ? [
                    [
                      "Industria",
                      "Indica el equipo, las condiciones de uso y los tiempos de parada.",
                    ],
                    [
                      "Construcción",
                      "Comparte los planos y la secuencia prevista de montaje.",
                    ],
                    [
                      "Particulares",
                      "Un croquis con medidas y fotos del espacio ayuda a definir el encargo.",
                    ],
                  ]
                : id === 6
                  ? [
                      [
                        "Fabricación",
                        "Del plano al montaje, coordinamos el corte, el curvado de chapa y perfiles, el mecanizado y la soldadura. En obra, el equipo se encarga del ensamblaje de las estructuras.",
                      ],
                      [
                        "Protección y acabado",
                        "El taller contempla imprimación y opciones de galvanizado o esmalte al horno según el proyecto.",
                      ],
                    ]
                  : []
            ).map(([a, b]) => (
              <div key={a}>
                <h3>{a}</h3>
                <p>{b}</p>
              </div>
            ))}
            {p.source && (
              <a className="more" href={p.source}>
                Ver publicación original ↗
              </a>
            )}
            {id !== 4 && (
              <Link className="more" href="/medios-productivos">
                Ver medios productivos ↗
              </Link>
            )}
            <CTA />
          </div>
          <div>
            <Viewer key={p.slug} item={p} />
          </div>
        </section>
      )}
      {index >= 0 && (
        <Link
          className="more"
          href={"/" + projects[(index + 1) % projects.length].slug}
        >
          Siguiente trabajo · {projects[(index + 1) % projects.length].title} →
        </Link>
      )}
      {(id === -1 || id === 7) && (
        <section className="related">
          <h2>
            {related.length
              ? "Trabajos relacionados"
              : "Otros trabajos del taller"}
          </h2>
          <Cards
            list={(related.length
              ? related
              : projects.filter((q) => q !== p)
            ).slice(0, 3)}
          />
        </section>
      )}
      {id === 2 && <Cards list={services} />}
      {id === 3 && <Cards list={projects} filter />}
      {id === 8 && <Archive />}
      {(id === 5 || id >= 10) && (
        <address>
          <div>
            <Phone />
            <strong>Teléfono</strong>
            <a href="tel:+34976603870">{contact[0]}</a>
            <span>976 603 712</span>
          </div>
          <div>
            <Mail />
            <strong>Correo electrónico</strong>
            <a href={"mailto:" + contact[1]}>{contact[1]}</a>
          </div>
          <div>
            <MapPin />
            <strong>Dirección</strong>
            <span>
              Polígono Valdemuel, nave 5<br />
              Av. Opel España, Épila
            </span>
          </div>
        </address>
      )}
      {(id === 9 || id === 5) && <Quote />}
    </>
  );
}
export default async function Page(props: Props) {
  const p = await find(props);
  return (
    <main id="main">
      {!p.slug ? (
        <>
          <Hero />
          <Story />
          <Studio />
          <Selected />
          <Workshop />
          <Cinema />
          <section className="assurance pad">
            {[6, 7].map((i) => (
              <Link key={i} href={"/" + pages[i].slug}>
                <div className="badgeIcon">
                  {i === 6 ? <ShieldCheck /> : <Users />}
                </div>
                <div className="tag">{pages[i].title}</div>
                <h3>
                  {i === 6
                    ? "Del diseño al acabado"
                    : "Industria, construcción y particulares"}
                </h3>
                <p>
                  {i === 6
                    ? "Diseño en 2D y 3D, selección de materiales y acabados para proteger cada superficie."
                    : "Una pieza de recambio, una escalera a medida o una estructura completa. Descubre qué necesitamos para estudiar tu encargo."}
                </p>
                <span className="see">
                  Ver {pages[i].title.toLowerCase()} ↗
                </span>
              </Link>
            ))}
          </section>
          <section className="pad journal">
            <div className="tag">Archivo del taller · 2012 — 2016</div>
            <h2>Novedades</h2>
            <Archive />
          </section>
        </>
      ) : (
        <>
          <div className="pad dark interior panorama">
            <Image fill unoptimized alt="" src={photo(p.image)} priority />
            <div className="tag">
              <Link href="/">Inicio</Link> / {p.category || "Talleres Calderón"}
            </div>
            <h1>
              <span>{p.title}</span>
            </h1>
            <p>{p.text}</p>
          </div>
          <div
            className={
              "pad detailBody " +
              (p.slug === "contacto" || p.slug === "presupuesto"
                ? "inquiry"
                : "")
            }
          >
            <Details p={p} />
          </div>
          {(p.slug === "servicios/mecanizados" ||
            p.slug === "medios-productivos") && <Cinema />}
        </>
      )}
      {(!p.slug || p.slug === "contacto") && <Location />}
      {!["presupuesto", "contacto"].includes(p.slug) && (
        <section className="pad call">
          <h2>Hablemos de tu próximo proyecto.</h2>
          <CTA />
        </section>
      )}
    </main>
  );
}
