import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { all, contact, services } from "../data";
import { WorksMap } from "../mapa";
import {
  Films,
  Gallery,
  Hero,
  LogoBanner,
  LogoWall,
  Process,
  Quote,
  ServiceViewer,
} from "../ui";

type Props = { params: Promise<{ path?: string[] }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return all.map((p) => ({ path: p.slug ? [p.slug] : [] }));
}
async function find({ params }: Props) {
  const slug = (await params).path?.join("/") ?? "";
  return all.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await find(props);
  const title =
    (p.slug ? p.title : "Estructuras metálicas en Épila, Zaragoza") +
    " | Talleres Calderón";
  return {
    title,
    description: p.text,
    openGraph: {
      title,
      description: p.text,
      images: ["/fotos/atardecer.webp"],
    },
  };
}

const picks = [
  [
    "atardecer",
    "Estructuras metálicas",
    "Estructura de una nave terminada, con el sol bajo al fondo",
  ],
  [
    "escalera",
    "Escaleras y barandillas",
    "Escalera interior con barandilla curva de acero inoxidable",
  ],
  [
    "deposito",
    "Depuradoras de agua",
    "Tuberías y rejillas en el interior de un depósito",
  ],
];
function Figures() {
  return (
    <dl className="figures">
      <div>
        <dt>años de oficio</dt>
        <dd>+40</dd>
      </div>

      <div>
        <dt>puentes grúa</dt>
        <dd>3</dd>
      </div>
    </dl>
  );
}
function Home() {
  return (
    <>
      <Hero />
      <LogoBanner />
      <Process />
      <section className="picks wrap">
        <div className="split">
          <h2>Trabajos realizados</h2>
          <Link className="more" href="/trabajos">
            Ver todos <ArrowUpRight size={19} />
          </Link>
        </div>
        <div>
          {picks.map(([image, title, alt]) => (
            <figure key={image}>
              <Image src={`/fotos/${image}.webp`} alt={alt} fill unoptimized />
              <figcaption>{title}</figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section className="index">
        <div className="wrap">
          <h2>¿Qué necesitas fabricar?</h2>
          <ul>
            {services.map((s) => (
              <li key={s.id}>
                <Link href={"/servicios#" + s.id}>
                  <Image
                    src={`/modelos/${s.id}.webp`}
                    alt=""
                    width={1280}
                    height={853}
                    unoptimized
                  />
                  <span>
                    {s.title}
                    <ArrowUpRight />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="family">
        <Image
          src="/fotos/hermanos.webp"
          alt="Los hermanos Calderón, sonrientes, junto a la plegadora del taller"
          width={1600}
          height={900}
          unoptimized
        />
        <div>
          <h2>Una familia, un oficio</h2>
          <p>
            Los hermanos Calderón continúan el oficio que la familia empezó a
            principios de los años 80: trabajar el metal, desde el plano hasta
            el montaje.
          </p>
          <Link className="more" href="/empresa">
            Conoce la empresa <ArrowUpRight size={19} />
          </Link>
          <Figures />
        </div>
      </section>
    </>
  );
}
function Company() {
  return (
    <>
      <Image
        className="wide wrap"
        src="/fotos/oficina2.webp"
        alt="Tres personas del equipo revisan un proyecto en la oficina"
        width={1280}
        height={720}
        unoptimized
        priority
      />
      <div className="wrap">
        <Figures />
      </div>
      <section className="floor">
        <div className="wrap split">
          <h2>Todo empieza en el banco de trabajo</h2>
          <p>
            Cortamos, plegamos, soldamos y mecanizamos en la misma nave. Así
            controlamos las medidas y los plazos de principio a fin.
          </p>
        </div>
        <Films />
      </section>
    </>
  );
}
function Contact() {
  return (
    <div className="contact wrap">
      <Quote />
      <div>
        <address>
          <a className="big" href={contact.tel}>
            {contact.phone}
          </a>
          <a href={"mailto:" + contact.mail}>{contact.mail}</a>
          <p>
            {contact.street}
            <br />
            {contact.town}
          </p>
        </address>
        <figure>
          <Image
            src="/fotos/fachada.webp"
            alt="Fachada de Talleres Calderón con el rótulo azul y una furgoneta"
            width={1280}
            height={720}
            unoptimized
          />
        </figure>
        <a
          className="map"
          href={contact.route}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image
            src="/images/epila.svg"
            alt="Plano del polígono Valdemuel"
            fill
            unoptimized
          />
          <span>
            Cómo llegar <ArrowUpRight size={18} />
          </span>
        </a>
      </div>
    </div>
  );
}
export default async function Page(props: Props) {
  const p = await find(props);
  if (!p.slug)
    return (
      <main id="main" data-page="inicio">
        <Home />
      </main>
    );
  const heading: Record<string, string> = {
    trabajos: "Trabajos realizados",
    servicios: "Qué hacemos y cómo",
    clientes: "Nuestros clientes",
    empresa: "Una empresa familiar",
    contacto: "Hablemos de tu proyecto",
  };
  // Encuadre de cada fotografía de cabecera
  const covers: Record<string, [file: string, position: string, alt: string]> =
    {
      trabajos: [
        "chispas",
        "50% 60%",
        "Chispas al repasar una pieza con la radial",
      ],
      servicios: [
        "sierra",
        "50% 40%",
        "Dos operarios preparan perfiles en la sierra de cinta",
      ],
      clientes: [
        "perfiles",
        "50% 60%",
        "Perfiles de acero y bastidores listos en el taller",
      ],
      empresa: [
        "torno",
        "50% 25%",
        "Un operario trabaja en una máquina del taller",
      ],
      contacto: [
        "plano",
        "50% 45%",
        "Plano de una escalera en la pantalla de la oficina",
      ],
    };
  const isPage = p.slug in heading;
  const [file, position, alt] = covers[p.slug] ?? [];
  return (
    <main id="main" data-page={p.slug}>
      <div className={file ? "title cover" : "title wrap"}>
        {file && (
          <Image
            src={`/fotos/${file}.webp`}
            alt={alt}
            width={1280}
            height={720}
            style={{ objectPosition: position }}
            unoptimized
            priority
          />
        )}
        <div>
          <h1>{heading[p.slug] ?? p.title}</h1>
          {p.slug !== "clientes" && <p>{p.text}</p>}
        </div>
      </div>
      {p.slug === "trabajos" && (
        <>
          <Gallery />
          <WorksMap />
        </>
      )}
      {p.slug === "servicios" && <ServiceViewer />}
      {p.slug === "clientes" && <LogoWall />}
      {p.slug === "empresa" && <Company />}
      {p.slug === "contacto" && <Contact />}
      {!isPage && <div className="legalEnd" />}
    </main>
  );
}
