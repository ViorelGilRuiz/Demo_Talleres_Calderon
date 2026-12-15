"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Menu,
  Play,
  Pause,
  ChevronDown,
  X,
  Expand,
} from "lucide-react";
import {
  pages,
  projects,
  services,
  photo,
  categories,
  type Entry,
} from "./data";
export function Header() {
  const path = usePathname(),
    [solid, set] = useState(false),
    [review, show] = useState(true);
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const scroll = () => set(scrollY > 30);
    scroll();
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  const links = (list: Entry[]) =>
    list.map((p) => (
      <Link
        aria-current={path === "/" + p.slug ? "page" : undefined}
        href={"/" + p.slug}
        key={p.slug}
      >
        {p.title}
      </Link>
    ));
  const [expanded, expand] = useState(false);
  const dropdown = useRef<HTMLButtonElement>(null);
  const navigation = [1, 6, 2, 4, 7, 3, 5, 8].map((i) => pages[i]);
  const directory = (
    <div className="directory">
      {categories.map((cat) => (
        <div key={cat}>
          <strong>{cat}</strong>
          {links(projects.filter((q) => q.category === cat))}
        </div>
      ))}
    </div>
  );
  return (
    <>
      <header
        className={solid ? "solid" : ""}
        onMouseLeave={() => expand(false)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) expand(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            expand(false);
            dropdown.current?.focus();
          }
        }}
      >
        <Link className="original" href="/">
          <Image
            src="/images/calderon.jpg"
            alt="Talleres Calderón Construcciones Metálicas · Inicio"
            width={432}
            height={72}
            unoptimized
            priority
          />
        </Link>
        <nav
          aria-label="Principal"
          onClick={(e) => {
            if ((e.target as Element).closest("a")) expand(false);
          }}
        >
          {links(navigation.slice(0, 5))}
          <div className="workNav">
            <Link href="/trabajos" onMouseEnter={() => expand(true)}>
              Trabajos realizados
            </Link>
            <button
              ref={dropdown}
              aria-label="Categorías de trabajos"
              aria-expanded={expanded}
              onClick={() => expand(!expanded)}
            >
              <ChevronDown size={17} />
            </button>
            {expanded && directory}
          </div>
          {links(navigation.slice(6))}
        </nav>
        <button
          className="toggle"
          aria-label="Abrir menú"
          onClick={() => menu.current?.showModal()}
        >
          <Menu />
        </button>
      </header>
      <dialog
        className="menu"
        ref={menu}
        aria-label="Navegación"
        onClick={(e) => {
          if ((e.target as Element).closest("button,a")) menu.current?.close();
        }}
      >
        <button aria-label="Cerrar menú">
          <X />
        </button>
        <Link href="/">Inicio</Link>
        {links(navigation.slice(0, 6))}
        <details>
          <summary>Explorar por categoría</summary>
          {directory}
        </details>
        {links(navigation.slice(6))}
        <Link href="/presupuesto">Solicitar presupuesto</Link>
      </dialog>
      {review && process.env.NEXT_PUBLIC_REVIEW !== "false" && (
        <aside>
          <span>Demo v3.0</span>
          <small>
            Talleres Calderón · Imágenes ilustrativas · Desarrollado por
            Ibersoft
          </small>
          <button
            aria-label="Ocultar panel de revisión"
            onClick={() => show(false)}
          >
            <X size={15} />
          </button>
        </aside>
      )}
    </>
  );
}
export function Effects() {
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let active = true,
      clean = () => {};
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (!active) return;
        gsap.registerPlugin(ScrollTrigger);
        const ctx = gsap.context(() => {
          gsap.utils
            .toArray<HTMLElement>(
              ".cards, .newsList, .serviceDeck, .machines > div:last-child, .stories",
            )
            .forEach((group) => {
              gsap.from(Array.from(group.children).slice(0, 3), {
                clipPath: "inset(0 0 16% 0)",
                y: 18,
                stagger: 0.09,
                duration: 0.65,
                ease: "power2.out",
                scrollTrigger: { trigger: group, start: "top 95%", once: true },
              });
            });
          gsap.utils.toArray<HTMLElement>("main section").forEach((el) => {
            if (el.getBoundingClientRect().top > innerHeight * 0.8)
              gsap.from(el, {
                y: 24,
                opacity: 0,
                duration: 0.6,
                scrollTrigger: { trigger: el, start: "top 96%", once: true },
              });
          });
          if (document.querySelector(".feature .mast figure img"))
            gsap.to(".feature .mast figure img", {
              scale: 1.13,
              yPercent: 5,
              scrollTrigger: {
                trigger: ".mast",
                scrub: true,
                start: "top top",
                end: "bottom top",
              },
            });
          document
            .querySelectorAll<HTMLElement>("[data-count]")
            .forEach((el) => {
              const target = Number(el.dataset.count);
              const val = { n: 0 };
              gsap.to(val, {
                n: target,
                duration: 1,
                onUpdate: () => {
                  el.textContent = Math.round(val.n).toString();
                },
                scrollTrigger: { trigger: el, once: true },
              });
            });
        });
        clean = () => ctx.revert();
      },
    );
    return () => {
      active = false;
      clean();
    };
  }, [path]);
  return null;
}
export function CTA() {
  return (
    <Link className="btn" href="/presupuesto">
      Solicitar presupuesto <ArrowUpRight />
    </Link>
  );
}
const films = [
  {
    title: "Torneado CNC",
    text: "La pieza gira mientras la herramienta retira material. En el primer plano se aprecia cómo cambia el diámetro a medida que avanza el corte.",
    author: "Vandurit inserti",
    file: "CNC_lathe.webm",
    license: "CC BY 3.0",
    url: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    title: "Taladrado en torno",
    text: "La broca se mantiene en el eje y el engranaje gira a su alrededor. Observa cómo las virutas salen por las ranuras de la broca.",
    author: "Musicaloris",
    file: "Drilling_a_gear_wheel_on_a_turning_machine.WebM",
    license: "CC0 1.0",
    url: "https://creativecommons.org/publicdomain/zero/1.0/",
  },
];
export function Cinema({ compact = false }: { compact?: boolean }) {
  const [current, choose] = useState(0);
  const film = films[current],
    player = useRef<HTMLVideoElement>(null),
    modal = useRef<HTMLDialogElement>(null);
  const display = (
    <>
      <div className="filmTabs">
        {films.map((f, i) => (
          <button
            key={i}
            aria-pressed={i === current}
            onClick={() => choose(i)}
          >
            0{i + 1} · {f.title}
          </button>
        ))}
      </div>
      <video
        key={current}
        ref={player}
        controls
        playsInline
        muted
        loop
        preload="none"
        poster={"/videos/" + current + ".jpg"}
        aria-label={film.title + " · vídeo de muestra sin sonido"}
      >
        <source src={"/videos/" + current + ".mp4"} type="video/mp4" />
        <source src={"/videos/" + current + ".webm"} type="video/webm" />
      </video>
      <div className="credits">
        Vídeo de muestra externo ·{" "}
        <a href={"https://commons.wikimedia.org/wiki/File:" + film.file}>
          {film.author}
        </a>{" "}
        · <a href={film.url}>{film.license}</a> · Edición sin sonido
      </div>
    </>
  );
  if (compact)
    return (
      <>
        <button
          className="watch"
          onClick={() => {
            modal.current?.showModal();
            player.current?.play().catch(() => {});
          }}
        >
          <Play size={16} fill="currentColor" />
          Ver vídeos
        </button>
        <dialog
          className="screen"
          aria-label="Vídeos de muestra"
          ref={modal}
          onClose={() => player.current?.pause()}
        >
          <button
            aria-label="Cerrar vídeos"
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
          {display}
        </dialog>
      </>
    );
  return (
    <section className="cinema pad dark" id="procesos">
      <div>
        <div className="tag">Procesos de fabricación</div>
        <h2>El metal en movimiento</h2>
        <div key={current} className="filmCopy">
          <h3>{film.title}</h3>
          <p>{film.text}</p>
        </div>
        <Link className="more" href="/servicios/mecanizados">
          Conocer el mecanizado ↗
        </Link>
      </div>
      <div>{display}</div>
    </section>
  );
}
const phases = [
  { label: "Pilares", time: 0, still: 2 },
  { label: "Pórticos", time: 3.1, still: 6 },
  { label: "Correas", time: 7.1, still: 9 },
  { label: "Cubierta", time: 9.2, still: 15 },
];
export function Hero() {
  const [playing, play] = useState(false),
    [active, mark] = useState(2);
  const vid = useRef<HTMLVideoElement>(null),
    progress = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const v = vid.current!;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (mq.matches) {
        v.pause();
        v.currentTime = 9;
      } else v.play().catch(() => {});
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  function jump(t: number) {
    const v = vid.current!;
    v.currentTime = t;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      v.play().catch(() => {});
  }
  return (
    <div className="hero dark premiere erection">
      <div className="buildFilm">
        <video
          ref={vid}
          poster="/videos/nave9.jpg"
          muted
          loop
          playsInline
          preload="metadata"
          onPlaying={() => play(true)}
          onPause={() => play(false)}
          aria-label="Animación 3D del montaje de una nave industrial"
          onTimeUpdate={({ currentTarget: v }) => {
            mark(phases.filter((p) => v.currentTime >= p.time).length - 1);
            if (progress.current)
              progress.current.style.transform =
                "scaleX(" + v.currentTime / 16 + ")";
          }}
        >
          <source src="/videos/nave.mp4" type="video/mp4" />
          <source src="/videos/nave.webm" type="video/webm" />
        </video>
      </div>
      <div className="intro">
        <div className="tag">Talleres Calderón · Épila, Zaragoza</div>
        <h1>
          <span>Estructuras</span>
          <span>metálicas.</span>
        </h1>
        <p>
          Más de 40 años diseñando, fabricando y montando estructuras de acero
          para naves industriales.
        </p>
        <div className="heroActions">
          <CTA />
          <Link className="see" href="/trabajos">
            Ver trabajos <ArrowUpRight size={20} />
          </Link>
        </div>
      </div>
      <div className="cutControls">
        <button
          className="pause"
          aria-label={playing ? "Pausar vídeo" : "Reproducir vídeo"}
          onClick={() =>
            vid.current?.paused
              ? vid.current.play().catch(() => {})
              : vid.current?.pause()
          }
        >
          {playing ? (
            <Pause fill="currentColor" size={16} />
          ) : (
            <Play fill="currentColor" size={16} />
          )}
        </button>
        <button
          className="fullFilm"
          aria-label="Ampliar montaje en 3D"
          onClick={() => {
            const v = vid.current! as HTMLVideoElement & {
              webkitEnterFullscreen?: () => void;
            };
            v.controls = true;
            const restore = () => {
              v.controls = false;
            };
            v.addEventListener("fullscreenchange", () => {
              if (!document.fullscreenElement) restore();
            });
            v.addEventListener("webkitendfullscreen", restore, { once: true });
            if (v.requestFullscreen) v.requestFullscreen().catch(restore);
            else v.webkitEnterFullscreen?.();
          }}
        >
          <Expand size={18} />
        </button>
        <span>Montaje en 3D · {phases[active]?.label}</span>
      </div>
      <div className="director">
        <div className="buildProgress">
          <span ref={progress} />
        </div>
        <div className="reels">
          {phases.map((p, k) => (
            <button
              key={k}
              aria-pressed={active === k}
              onClick={() =>
                jump(
                  matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? p.still
                    : p.time + 0.05,
                )
              }
            >
              <Image
                src={"/videos/nave" + p.still + ".jpg"}
                alt=""
                width={80}
                height={48}
                unoptimized
              />
              <span>
                <small>0{k + 1}</small>
                {p.label}
              </span>
            </button>
          ))}
        </div>
        <div className="extra">
          <Cinema compact />
          <a aria-label="Descubrir la empresa" href="#empresa">
            <ArrowDown />
          </a>
        </div>
      </div>
    </div>
  );
}
export function Cards({
  list,
  filter = false,
}: {
  list: Entry[];
  filter?: boolean;
}) {
  const [cat, set] = useState("Todos");
  return (
    <>
      {filter && (
        <div className="filters">
          {["Todos", ...categories].map((c) => (
            <button key={c} aria-pressed={cat === c} onClick={() => set(c)}>
              {c}
            </button>
          ))}
        </div>
      )}
      <p className="note">
        Imágenes ilustrativas generadas para la demo.{" "}
        {filter ? "Consulta las fotos originales desde cada ficha." : ""}
      </p>
      <div className="cards" key={cat}>
        {list
          .filter((p) => cat === "Todos" || p.category === cat)
          .map((p) => (
            <Link key={p.slug} href={"/" + p.slug}>
              <div className="frame">
                <Image
                  fill
                  unoptimized
                  sizes="(max-width: 700px) 100vw, 33vw"
                  src={photo(p.image)}
                  alt=""
                />
              </div>
              {p.category && <small>{p.category}</small>}
              <h3>
                {p.title}
                <ArrowUpRight />
              </h3>
              {!p.category && <p>{p.text.split(".")[0]}.</p>}
            </Link>
          ))}
      </div>
    </>
  );
}
export function Viewer({ item }: { item: Entry }) {
  const ref = useRef<HTMLDialogElement>(null),
    [index, set] = useState(projects.findIndex((p) => p.slug === item.slug));
  const p = projects[index] || item;
  return (
    <>
      <button
        className="frame zoom"
        aria-label="Ampliar imagen"
        onClick={() => ref.current?.showModal()}
      >
        <Image
          src={photo(item.image)}
          fill
          unoptimized
          alt="Imagen ilustrativa"
        />
        <Expand />
      </button>
      <small>Recreación ilustrativa · No corresponde a una obra real</small>
      <dialog ref={ref} className="viewer" aria-label="Galería ilustrativa">
        <button aria-label="Cerrar" onClick={() => ref.current?.close()}>
          <X />
        </button>
        <div className="frame">
          <Image unoptimized fill src={photo(p.image)} alt={p.title} />
        </div>
        <div className="flex justify-between items-center" aria-live="polite">
          {index >= 0 && (
            <button
              aria-label="Anterior"
              onClick={() =>
                set((index + projects.length - 1) % projects.length)
              }
            >
              <ArrowLeft />
            </button>
          )}
          Ilustración · {p.title}
          {index >= 0 && (
            <button
              aria-label="Siguiente"
              onClick={() => set((index + 1) % projects.length)}
            >
              <ArrowRight />
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}
export function Quote() {
  const [msg, set] = useState("");
  return (
    <form
      autoComplete="off"
      onInvalid={() => set("Revisa los campos marcados antes de continuar.")}
      onSubmit={(e) => {
        e.preventDefault();
        e.currentTarget.reset();
        set("Simulación completada. No se ha enviado ni guardado información.");
      }}
    >
      <div className="wide formTitle">
        <div className="tag">Simulación</div>
        <h2>Cuéntanos tu proyecto</h2>
      </div>
      <strong className="wide">
        Usa datos ficticios. Esta demostración no envía ni guarda información.
        Los campos con * son obligatorios.
      </strong>
      <label>
        Nombre y apellidos *<input required pattern=".*\S.*" minLength={3} />
      </label>
      <label>
        Empresa
        <input />
      </label>
      <label>
        Correo electrónico *<input required type="email" />
      </label>
      <label>
        Teléfono *
        <input
          required
          type="tel"
          pattern="[+0-9 ]{7,20}"
          onInput={(e) =>
            e.currentTarget.setCustomValidity(
              e.currentTarget.value.replace(/\D/g, "").length < 7
                ? "Introduce al menos siete cifras"
                : "",
            )
          }
        />
      </label>
      <label className="wide">
        Servicio requerido *
        <select required defaultValue="">
          <option value="" disabled>
            Elige una especialidad
          </option>
          {services.map((p) => (
            <option key={p.slug}>{p.title}</option>
          ))}
          <option>Otra consulta</option>
        </select>
      </label>
      <label className="wide">
        Descripción del proyecto *
        <textarea
          required
          minLength={10}
          rows={5}
          onInput={(e) =>
            e.currentTarget.setCustomValidity(
              e.currentTarget.value.trim().length < 10
                ? "Describe el proyecto en al menos diez caracteres"
                : "",
            )
          }
        />
      </label>
      <label className="wide">
        Planos, fotografías o documentación
        <input multiple type="file" />
      </label>
      <button className="btn">
        Simular envío <ArrowUpRight />
      </button>
      <p role="status">{msg}</p>
    </form>
  );
}
