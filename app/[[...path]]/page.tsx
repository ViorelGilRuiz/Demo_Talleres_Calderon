import { Feature } from "../features";
import { ClientBanner, WorksMap } from "../clientes";
import { Phone, Mail, MapPin } from "lucide-react";
import { Studio, Selected, Workshop } from "../studio";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { all, pages, projects, contact, photo, type Entry } from "../data";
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
          <span data-count="3300">3.300</span> m²
        </b>
        Superficie de taller
      </div>
      <div>
        <b>3</b>Puentes grúa
      </div>
    </div>
  );
}
function Story() {
  return (
    <section id="empresa" className="story pad">
      <div>
        <div className="tag">La empresa</div>
        <h2>Un taller familiar con más de 40 años.</h2>
        <p>{pages[1].text}</p>
        <Link className="see" href="/empresa">
          Conoce nuestra historia ↗
        </Link>
      </div>
      <figure>
        <Image
          width={760}
          height={504}
          src={photo(42)}
          unoptimized
          alt="Dos miembros del equipo de Talleres Calderón junto a la plegadora"
        />
        <figcaption>El equipo, en el taller de Épila</figcaption>
      </figure>
      <Stats />
    </section>
  );
}
import { SiteMap } from "../ui";
function Location() {
  return (
    <section id="ubicacion" className="location pad visit">
      <div>
        <div className="tag">Épila · Zaragoza</div>
        <h2>El taller de Épila</h2>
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
          Abrir ruta en Google Maps ↗
        </a>
      </div>
      <SiteMap />
    </section>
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
      {[1, -1].includes(id) && (
        <section className="split">
          <div>
            {id === 1 && <Stats />}
            {id === -1 && (
              <div className="tag">
                {p.category ? "Archivo de trabajos" : "Especialidad"}
              </div>
            )}
            {p.source && (
              <a className="more" href={p.source}>
                Ver publicación original ↗
              </a>
            )}
            {id !== 4 && (
              <Link className="more" href="/medios-productivos">
                Conocer el taller ↗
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
      {id === -1 && (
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

      {id >= 10 && (
        <address>
          <div>
            <Phone />
            <strong>Teléfono</strong>
            <a href="tel:+34976603870">{contact[0]}</a>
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
      {id === 9 && <Quote />}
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
          <ClientBanner />
          <Story />
          <Studio />
          <Selected />
          <Workshop />
          <Cinema />
          <WorksMap />
        </>
      ) : [2, 3, 4, 5, 6, 7, 8].includes(pages.indexOf(p)) ? (
        <Feature slug={p.slug} />
      ) : (
        <>
          {" "}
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
          {p.slug === "servicios/mecanizados" && <Cinema />}
        </>
      )}
      {(!p.slug || p.slug === "contacto") && <Location />}
      {!["presupuesto", "contacto"].includes(p.slug) && (
        <section className="pad call">
          <h2>¿Qué necesitas fabricar?</h2>
          <CTA />
        </section>
      )}
    </main>
  );
}
