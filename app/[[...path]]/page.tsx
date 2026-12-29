import { Location } from "../location";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone, Mail, ArrowUpRight } from "lucide-react";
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
      images: [{ url: "/images/compartir.jpg", width: 1200, height: 630 }],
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
function Figures({ children }: { children?: React.ReactNode }) {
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
      {children}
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
          <h2>Nuestros servicios</h2>
          <ul>
            {services.map((s) => (
              <li key={s.id}>
                <Link href={"/servicios#" + s.id}>
                  <Image
                    src={`/modelos/mini/${s.id}.webp`}
                    alt=""
                    width={640}
                    height={427}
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
const stages = [
  [
    "diseno",
    "Diseñamos",
    "Revisamos tu croquis, las medidas y los puntos de unión antes de dibujar el plano.",
    "Diseño de una escalera en el ordenador de la oficina",
    "38% 50%",
  ],
  [
    "radial",
    "Fabricamos",
    "Cortamos, plegamos y soldamos los perfiles en la nave de Épila.",
    "Un operario repasa una pieza con la radial entre chispas",
    "52% 50%",
  ],
  [
    "cercha",
    "Montamos",
    "En obra, colocamos los pilares y unimos las cerchas que sostienen la cubierta.",
    "Montaje de una cercha con grúa y plataforma elevadora",
    "42% 50%",
  ],
];
function Company() {
  return (
    <>
      <section className="family story">
        <Image
          src="/fotos/familia.webp"
          alt="Dos miembros del equipo revisan juntos un plano en la oficina"
          width={1280}
          height={720}
          unoptimized
          priority
        />
        <div>
          <h2>Una empresa familiar desde los años 80</h2>
          <p>
            En Épila, los hermanos Calderón continúan el oficio familiar. El
            equipo que estudia tu proyecto trabaja junto a quienes fabrican y
            montan cada pieza.
          </p>
          <Figures>
            <div>
              <dt>servicios</dt>
              <dd>{services.length}</dd>
            </div>
          </Figures>
        </div>
      </section>
      <section className="stages wrap">
        <h2>Del plano al montaje</h2>
        <ol>
          {stages.map(([file, title, text, alt, position]) => (
            <li key={file}>
              <div>
                <Image
                  src={`/fotos/${file}.webp`}
                  alt={alt}
                  width={1280}
                  height={720}
                  style={{ objectPosition: position }}
                  unoptimized
                />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
              <Link
                className="stageLink"
                href={
                  file === "diseno"
                    ? "/contacto#presupuesto"
                    : file === "radial"
                      ? "/servicios"
                      : "/trabajos"
                }
              >
                {file === "diseno"
                  ? "Consultar mi proyecto"
                  : file === "radial"
                    ? "Explorar procesos en 3D"
                    : "Ver trabajos realizados"}
                <ArrowUpRight size={17} />
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <section className="floor">
        <div className="hall">
          <Image
            src="/fotos/taller.webp"
            alt="Vista general de la nave, con bastidores en fabricación y perfiles de acero"
            width={1280}
            height={720}
            unoptimized
          />
          <div className="wrap split">
            <h2>Todo empieza en el banco de trabajo</h2>
            <p>
              Cortamos, plegamos, soldamos y mecanizamos en la misma nave. Así
              controlamos las medidas y los plazos de principio a fin.
            </p>
          </div>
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
          <a className="big directLine" href={contact.tel}>
            <Phone size={23} />
            {contact.phone}
          </a>
          <a className="directLine" href={"mailto:" + contact.mail}>
            <Mail size={21} />
            {contact.mail}
          </a>
        </address>
        <Location />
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
    clientes: "Clientes que confían en nosotros",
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
        "50% 6%",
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
      {p.more && (
        <dl className="policy wrap">
          {p.more.map(([title, text]) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      )}
      {!isPage && <div className="legalEnd" />}
    </main>
  );
}
