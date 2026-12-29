"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Menu,
  Pause,
  Phone,
  Play,
  X,
} from "lucide-react";
import { usePlayback } from "./playback";

import { Film } from "./film";
import { Model } from "./modelo";
import { models, type ModelName } from "./pasos";
import { clients, company, contact, pages, services, works } from "./data";

export function Header() {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const links = pages.slice(1).map((p) => (
    <Link
      key={p.slug}
      href={"/" + p.slug}
      aria-current={path === "/" + p.slug ? "page" : undefined}
    >
      {p.title}
    </Link>
  ));
  return (
    <header>
      <Link className="brand" href="/">
        <Image
          src="/images/calderon.jpg"
          alt="Talleres Calderón · Inicio"
          width={432}
          height={72}
          unoptimized
          priority
        />
      </Link>
      <nav aria-label="Principal">{links}</nav>
      <a
        className="phone"
        href={contact.tel}
        aria-label={"Llamar al " + contact.phone}
      >
        <Phone size={18} />
        <span>{contact.phone}</span>
      </a>
      <button
        className="toggle"
        aria-label="Abrir menú"
        onClick={() => menu.current?.showModal()}
      >
        <Menu />
      </button>
      <dialog
        className="menu"
        ref={menu}
        aria-label="Menú"
        onClick={(e) => {
          if ((e.target as Element).closest("a,button")) menu.current?.close();
        }}
      >
        <button aria-label="Cerrar menú">
          <X />
        </button>
        {links}
        <a href={contact.tel}>{contact.phone}</a>
      </dialog>
    </header>
  );
}

const chapters = [
  { label: "Taller", time: 0, still: 1.5 },
  { label: "Diseño", time: 7.2, still: 10.5 },
  { label: "Fabricación", time: 14.4, still: 19 },
  { label: "Montaje", time: 24.4, still: 27 },
];
export function Hero() {
  const video = useRef<HTMLVideoElement>(null),
    bar = useRef<HTMLDivElement>(null);
  const [playing, play] = useState(false),
    [active, mark] = useState(0);
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const playback = usePlayback(video);
  const [staticMode, setStills] = useState(false);
  useEffect(() => {
    const v = video.current!;
    const check = () => {
      if (v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || v.error)
        setStills(true);
    };
    check();
    const id = setTimeout(check, 2000);
    return () => clearTimeout(id);
  }, []);
  return (
    <section className="hero">
      <video
        ref={video}
        poster={
          staticMode
            ? "/videos/capitulo-" + active + ".webp"
            : "/videos/portada.jpg"
        }
        onError={() => setStills(true)}
        muted
        loop
        playsInline
        preload="none"
        aria-label="El trabajo de Talleres Calderón, desde el taller hasta el montaje en obra"
        onPlaying={() => play(true)}
        onPause={() => play(false)}
        onTimeUpdate={({ currentTarget: v }) => {
          const i = chapters.filter((c) => v.currentTime >= c.time).length - 1;
          const from = chapters[i].time,
            to = chapters[i + 1]?.time ?? v.duration;
          mark(i);
          bar.current?.style.setProperty(
            "--played",
            String((v.currentTime - from) / (to - from)),
          );
        }}
      >
        <source
          src="/videos/portada-movil.mp4"
          type="video/mp4"
          media="(max-width: 800px)"
        />
        <source
          onError={() => setStills(true)}
          src="/videos/portada.mp4"
          type="video/mp4"
        />
      </video>
      <div className="heroCopy">
        <h1>
          Del taller
          <br />a la obra.
        </h1>
        <p>{pages[0].text}</p>
        <div className="actions">
          <Link className="btn light" href="/contacto">
            Pedir presupuesto
          </Link>
          <Link className="btn line" href="/trabajos">
            Ver trabajos
          </Link>
        </div>
      </div>
      <div className="heroBar">
        <div className="chapters" ref={bar}>
          {chapters.map((c, i) => (
            <button
              key={c.label}
              aria-pressed={active === i}
              data-done={active > i}
              onClick={() => {
                if (staticMode) {
                  mark(i);
                  return;
                }
                playback.seek(calm() ? c.still : c.time + 0.1);
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
        {!staticMode && (
          <>
            <button
              className="round"
              aria-label={playing ? "Pausar vídeo" : "Reproducir vídeo"}
              onClick={playback.toggle}
            >
              {playing ? <Pause size={17} /> : <Play size={17} />}
            </button>
          </>
        )}
      </div>
    </section>
  );
}

type Client = (typeof clients)[number];
/** Iguala la superficie de cada logotipo para que ninguno pese más que otro. */
function Logo({ client: [name, file, width, height] }: { client: Client }) {
  return (
    <Image
      className="logo"
      src={`/marcas/${file}.png`}
      alt={name}
      width={width}
      height={height}
      unoptimized
      loading="eager"
      style={
        { "--k": Math.sqrt(width / height).toFixed(3) } as React.CSSProperties
      }
    />
  );
}
export function LogoBanner() {
  const [stopped, stop] = useState(false);
  return (
    <section className="trust">
      <h2>
        <Link href="/clientes">Clientes que confían en nosotros</Link>
      </h2>
      <div className="banner">
        <div className="belt" data-stopped={stopped}>
          {[0, 1].map((half) => (
            <ul key={half} aria-hidden={half > 0 || undefined}>
              {clients.map((c) => (
                <li key={c[0]}>
                  <Logo client={c} />
                </li>
              ))}
            </ul>
          ))}
        </div>
        <button
          className="round"
          aria-label={stopped ? "Mover logotipos" : "Detener logotipos"}
          onClick={() => stop(!stopped)}
        >
          {stopped ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>
    </section>
  );
}
/** Dos filas de tarjetas que se cruzan. Las copias solo rellenan el bucle. */
export function LogoWall() {
  const [stopped, stop] = useState(false);
  const rows = [clients.slice(0, 6), clients.slice(6)];
  return (
    <div className="wall" data-stopped={stopped}>
      {rows.map((row, r) => (
        <div className="lane" key={r}>
          {[0, 1, 2, 3].map((copy) => (
            <ul key={copy} aria-hidden={copy > 0 || undefined}>
              {row.map((c, i) => (
                <li key={c[0]} style={{ animationDelay: `${i * 90}ms` }}>
                  <Logo client={c} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      ))}
      <button
        className="round"
        aria-label={stopped ? "Mover logotipos" : "Detener logotipos"}
        onClick={() => stop(!stopped)}
      >
        {stopped ? <Play size={17} /> : <Pause size={17} />}
      </button>
    </div>
  );
}

export function Process() {
  const [name, pick] = useState<ModelName>("nave");
  return (
    <section className="process">
      <div className="wrap">
        <div className="split">
          <h2>Así levantamos una nave</h2>
          <div className="tabs">
            {(["nave", "union"] as const).map((n) => (
              <button key={n} aria-pressed={n === name} onClick={() => pick(n)}>
                {models[n].label}
              </button>
            ))}
          </div>
        </div>
        <Model name={name} />
      </div>
    </section>
  );
}

export function ServiceViewer() {
  const [index, pick] = useState(0);
  const service = services[index];
  useEffect(() => {
    const read = () => {
      const i = services.findIndex((s) => "#" + s.id === location.hash);
      if (i >= 0) pick(i);
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  return (
    <div className="viewer wrap">
      <div className="picker" role="group" aria-label="Servicios">
        {services.map((s, i) => (
          <button
            key={s.id}
            aria-pressed={i === index}
            onClick={() => {
              pick(i);
              history.replaceState(null, "", "#" + s.id);
            }}
          >
            <Image
              src={`/modelos/mini/${s.id}.webp`}
              alt=""
              width={96}
              height={64}
              unoptimized
            />
            {s.title}
          </button>
        ))}
      </div>
      <div>
        <div className="about" aria-live="polite">
          <h2>{service.title}</h2>
          <p>{service.text}</p>
        </div>
        <Model name={service.id} />
      </div>
    </div>
  );
}

export function Gallery() {
  const box = useRef<HTMLDialogElement>(null);
  const [index, set] = useState(0);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const move = (n: number) =>
    set((old) => (old + n + works.length) % works.length);
  return (
    <>
      <div className="gallery wrap">
        {works.map((w, i) => (
          <button
            key={w.image}
            onClick={() => {
              set(i);
              box.current?.showModal();
            }}
          >
            <Image
              src={`/fotos/${w.image}.webp`}
              alt={w.alt}
              fill
              unoptimized
              loading={i < 3 ? "eager" : "lazy"}
            />
            <span>
              {w.title}
              {w.image.endsWith("-3d") && <small>Modelo 3D</small>}
            </span>
          </button>
        ))}
      </div>
      <dialog
        className="lightbox"
        ref={box}
        aria-label="Trabajo ampliado"
        onTouchStart={(e) => {
          const t = e.touches[0];
          swipe.current =
            e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchCancel={() => {
          swipe.current = null;
        }}
        onTouchEnd={(e) => {
          const start = swipe.current;
          swipe.current = null;
          if (!start || e.touches.length) return;
          const t = e.changedTouches[0],
            x = t.clientX - start.x,
            y = t.clientY - start.y;
          if (Math.abs(x) > 54 && Math.abs(x) > 2 * Math.abs(y))
            move(x < 0 ? 1 : -1);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) box.current?.close();
        }}
      >
        <Image
          src={`/fotos/${works[index].image}.webp`}
          alt={works[index].alt}
          width={1280}
          height={720}
          unoptimized
          loading="lazy"
        />
        <div>
          <strong aria-live="polite">
            <small>
              {index + 1} / {works.length}
            </small>
            <span>{works[index].title}</span>
          </strong>
          <button
            className="round"
            aria-label="Anterior"
            onClick={() => move(-1)}
          >
            <ArrowLeft size={18} />
          </button>
          <button
            className="round"
            aria-label="Siguiente"
            onClick={() => move(1)}
          >
            <ArrowRight size={18} />
          </button>
          <button
            className="round"
            aria-label="Cerrar"
            onClick={() => box.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
      </dialog>
    </>
  );
}

const films = [
  ["plegado", "Plegado"],
  ["soldadura", "Soldadura"],
  ["fresa", "Fresado"],
  ["torno", "Torneado"],
];
export function Films() {
  return (
    <div className="films wrap">
      {films.map(([file, label]) => (
        <figure key={file}>
          <Film name={file} label={label} />
          <figcaption>{label}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export function Quote() {
  const [msg, set] = useState("");
  const [draft, keep] = useState("");
  const [copied, copy] = useState(false);
  return (
    <form
      className="quote"
      onInvalid={() => set("Revisa los campos marcados antes de continuar.")}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const body = [...data]
          .filter(([, v]) => v)
          .map(([k, v]) => k + ": " + v)
          .join("\n");
        keep(body);
        copy(false);
        location.href = `mailto:${contact.mail}?subject=${encodeURIComponent("Presupuesto · " + data.get("Servicio"))}&body=${encodeURIComponent(body)}`;
        set(
          `Hemos preparado el mensaje en tu correo. Adjunta tus planos o fotos y envíalo. Si no se abre, escribe a ${contact.mail} o llama al ${contact.phone}.`,
        );
      }}
    >
      <label>
        Nombre
        <input
          name="Nombre"
          autoComplete="name"
          required
          minLength={3}
          pattern=".*\S.*"
        />
      </label>
      <label>
        Teléfono
        <input
          name="Teléfono"
          type="tel"
          autoComplete="tel"
          required
          pattern="[+0-9 ]{9,20}"
          title="Escribe un teléfono de al menos nueve cifras"
        />
      </label>
      <label className="wide">
        Correo electrónico
        <input name="Correo" type="email" autoComplete="email" required />
      </label>
      <label className="wide">
        ¿Qué necesitas?
        <select name="Servicio" required defaultValue="">
          <option value="" disabled>
            Elige un servicio
          </option>
          {services.map((s) => (
            <option key={s.id}>{s.title}</option>
          ))}
          <option>Otro trabajo</option>
        </select>
      </label>
      <label className="wide">
        Medidas, material y plazo
        <textarea name="Proyecto" required minLength={10} rows={5} />
      </label>
      <div className="consent wide">
        <label>
          <input
            type="checkbox"
            name="Privacidad"
            value="He leído y acepto la política de privacidad"
            required
          />
          <span>
            He leído y acepto la{" "}
            <a href="/privacidad" target="_blank">
              política de privacidad
            </a>
          </span>
        </label>
        <p>
          <b>Protección de datos.</b> Responsable: {company} Finalidad:
          responder a tu consulta y preparar el presupuesto. No cedemos tus
          datos a terceros, salvo obligación legal. Puedes acceder a ellos,
          rectificarlos, suprimirlos y ejercer el resto de tus derechos en{" "}
          {contact.mail}.
        </p>
      </div>
      <button className="btn">Preparar correo</button>
      <p role="status">
        {msg ||
          "Se abrirá tu correo con el mensaje escrito para que añadas planos o fotos."}
      </p>
      {draft && (
        <button
          type="button"
          className="more"
          onClick={() =>
            navigator.clipboard.writeText(draft).then(
              () => copy(true),
              () => {},
            )
          }
        >
          {copied
            ? "Mensaje copiado"
            : "¿No se abre el correo? Copia el mensaje"}
        </button>
      )}
    </form>
  );
}
