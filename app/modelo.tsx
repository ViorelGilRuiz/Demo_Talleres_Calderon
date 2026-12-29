"use client";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Expand,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shrink,
  Undo2,
  X,
} from "lucide-react";
import type { Engine, Mode, Spot, View } from "./3d/motor";
import { tips } from "./3d/puntos";
import { models, type ModelName } from "./pasos";

const modes: [Mode, string][] = [
  ["real", "Realista"],
  ["tecnico", "Técnico"],
  ["explosion", "Explosionado"],
];
const views: [View, string][] = [
  ["iso", "3D"],
  ["frente", "Frente"],
  ["lado", "Lado"],
  ["planta", "Planta"],
];

export function Model({ name }: { name: ModelName }) {
  const box = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    line = useRef<HTMLOListElement>(null),
    dots = useRef<HTMLDivElement>(null);
  const engine = useRef<Engine | null>(null);
  const wanted = useRef(name);
  /** Fase pedida mientras el modelo se prepara */
  const asked = useRef<number | null>(null);
  const loading = useRef(true);
  const [step, setStep] = useState(models[name].steps.length - 1);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, fail] = useState(false);
  const [mode, setMode] = useState<Mode>("real");
  const [view, setView] = useState<View>("iso");
  const [points, showPoints] = useState(true);
  const [tip, setTip] = useState<number | null>(null);
  const [full, setFull] = useState(false);
  const { steps, label } = models[name];
  const notes = tips[name];

  /** Al terminar la preparación: la fase pedida o el montaje completo. */
  function begun() {
    const e = engine.current;
    loading.current = false;
    if (!e) return;
    if (asked.current !== null) e.go(asked.current);
    else if (!e.soft && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      e.play();
    asked.current = null;
  }
  useEffect(() => {
    const el = canvas.current!,
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let gone = false,
      starting = false,
      seen = false;
    const sync = () => engine.current?.visible(seen && !document.hidden);
    const lost = () => {
      engine.current?.stop();
      engine.current = null;
      fail(true);
      setReady(false);
      setPlaying(false);
    };
    const progress = (p: number, at: number) => {
      line.current?.style.setProperty("--p", p.toFixed(3));
      setStep(Math.max(0, at));
    };
    const place = (list: Spot[]) =>
      list.forEach((s, i) => {
        const dot = dots.current?.children[i] as HTMLElement | undefined;
        if (!dot) return;
        dot.style.transform = `translate(${s.x * el.clientWidth}px, ${s.y * el.clientHeight}px)`;
        dot.hidden = !s.show;
        dot.dataset.behind = String(s.behind);
      });
    const begin = async () => {
      const { motor } = await import("./3d/motor");
      const made = await motor(el, {
        still: mq.matches,
        hooks: {
          progress,
          playing: setPlaying,
          spots: place,
          calm: (on) => box.current && (box.current.dataset.still = String(on)),
        },
      });
      if (gone) return made.stop();
      let first = wanted.current;
      await made.load(first, models[first].steps.length, true);
      while (!gone && wanted.current !== first) {
        first = wanted.current;
        await made.load(first, models[first].steps.length, true);
      }
      if (gone) return made.stop();
      engine.current = made;
      setReady(true);
      sync();
      begun();
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      sync();
    });
    watch.observe(el);
    // Se prepara un poco antes de llegar a él
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || starting) return;
        starting = true;
        begin().catch(() => !gone && lost());
      },
      { rootMargin: "0px 0px 30% 0px" },
    );
    near.observe(el);
    const screen = () => {
      const on = document.fullscreenElement === box.current;
      setFull(on);
      engine.current?.full(on);
    };
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("fullscreenchange", screen);
    el.addEventListener("webglcontextlost", lost);
    return () => {
      gone = true;
      watch.disconnect();
      near.disconnect();
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("fullscreenchange", screen);
      el.removeEventListener("webglcontextlost", lost);
      engine.current?.stop();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    if (wanted.current === name) return;
    wanted.current = name;
    setTip(null);
    setView("iso");
    setMode((m) => (m === "explosion" ? "real" : m));
    setStep(0);
    asked.current = null;
    const e = engine.current;
    if (!e) return;
    loading.current = true;
    e.load(name, models[name].steps.length, true).then(() => {
      if (wanted.current === name && engine.current === e) begun();
    });
  }, [name]);

  // Sin pantalla completa nativa (iPhone) el visor ocupa toda la ventana
  useEffect(() => {
    if (!full || document.fullscreenElement) return;
    const leave = (e: KeyboardEvent) => {
      if (e.key === "Escape") expand();
    };
    document.body.style.overflow = "hidden";
    addEventListener("keydown", leave);
    return () => {
      document.body.style.overflow = "";
      removeEventListener("keydown", leave);
    };
  });
  function expand() {
    const el = box.current!;
    if (document.fullscreenElement) return void document.exitFullscreen();
    const css = () => {
      setFull(!full);
      engine.current?.full(!full);
    };
    if (full || !el.requestFullscreen) return css();
    el.requestFullscreen().catch(css);
  }
  const closeTip = () => {
    setTip(null);
    engine.current?.close();
  };
  const current = Math.min(step, steps.length - 1);
  return (
    <div
      className="model"
      ref={box}
      data-model={name}
      data-ready={ready}
      data-full={full}
    >
      <div className="seg modes" role="group" aria-label="Aspecto del modelo">
        {modes.map(([id, text]) => (
          <button
            key={id}
            disabled={!ready}
            aria-pressed={mode === id}
            onClick={() => {
              setMode(id);
              setTip(null);
              engine.current?.mode(id);
            }}
          >
            {text}
          </button>
        ))}
      </div>
      <div className="seg views" role="group" aria-label="Punto de vista">
        {views.map(([id, text]) => (
          <button
            key={id}
            disabled={!ready}
            aria-pressed={view === id}
            aria-label={id === "iso" ? "3D, vista en perspectiva" : undefined}
            onClick={() => {
              setView(id);
              setTip(null);
              engine.current?.view(id);
            }}
          >
            {text}
          </button>
        ))}
      </div>
      <div className="acts">
        <button
          disabled={!ready}
          className="zoom"
          aria-label="Alejar"
          title="Alejar"
          onClick={() => engine.current?.zoom(1.3)}
        >
          <Minus size={19} />
        </button>
        <button
          disabled={!ready}
          className="zoom"
          aria-label="Acercar"
          title="Acercar"
          onClick={() => engine.current?.zoom(0.75)}
        >
          <Plus size={19} />
        </button>
        <button
          disabled={!ready}
          aria-label="Restablecer cámara"
          title="Restablecer cámara"
          onClick={() => {
            setView("iso");
            setTip(null);
            engine.current?.view("iso");
          }}
        >
          <RotateCcw size={18} />
        </button>
        <button
          disabled={!ready}
          aria-pressed={points}
          aria-label="Mostrar explicaciones de las piezas"
          title="Explicaciones de las piezas"
          onClick={() => {
            if (tip !== null) closeTip();
            showPoints(!points);
          }}
        >
          <MapPin size={18} />
        </button>
        <button
          disabled={!ready}
          aria-label={full ? "Salir de pantalla completa" : "Pantalla completa"}
          title={full ? "Salir de pantalla completa" : "Pantalla completa"}
          onClick={expand}
        >
          {full ? <Shrink size={18} /> : <Expand size={18} />}
        </button>
      </div>
      <div className="stage">
        {!ready && (
          <Image src={`/modelos/${name}.webp`} alt={label} fill unoptimized />
        )}
        <canvas
          ref={canvas}
          aria-hidden={!ready}
          tabIndex={ready ? 0 : -1}
          onKeyDown={(e) => {
            const keys: Record<string, () => void> = {
              ArrowLeft: () => engine.current?.rotate(-Math.PI / 12),
              ArrowRight: () => engine.current?.rotate(Math.PI / 12),
              ArrowUp: () => engine.current?.rotate(0, -Math.PI / 24),
              ArrowDown: () => engine.current?.rotate(0, Math.PI / 24),
              "+": () => engine.current?.zoom(0.75),
              "-": () => engine.current?.zoom(1.3),
            };
            if (!keys[e.key] || e.ctrlKey || e.metaKey) return;
            e.preventDefault();
            keys[e.key]();
          }}
          role="img"
          aria-label={`Modelo 3D: ${label}. ${steps[current][0]}. Gira con las flechas y acerca con más y menos.`}
        />
        <div className="dots" ref={dots} hidden={!ready || !points}>
          {notes.map((n, i) => (
            <button
              key={name + n.title}
              hidden
              aria-label={n.title}
              aria-expanded={tip === i}
              onClick={() => {
                setTip(i);
                engine.current?.look(i);
              }}
            >
              <span>{n.title}</span>
            </button>
          ))}
        </div>
        {tip !== null && (
          <div className="note" role="status">
            <b>{notes[tip].title}</b>
            <p>{notes[tip].text}</p>
            <button aria-label="Cerrar explicación" onClick={closeTip}>
              <X size={18} />
            </button>
          </div>
        )}
        {failed && <span className="hint">Vista estática</span>}
      </div>
      <div className="run">
        <button
          className="modelPlay"
          disabled={!ready}
          aria-label={playing ? "Pausar modelo" : "Reanudar modelo"}
          title={playing ? "Pausar" : "Ver el montaje"}
          onClick={() => {
            if (playing) return engine.current?.pause();
            setTip(null);
            if (mode === "explosion") setMode("real");
            engine.current?.play();
          }}
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button
          className="undo"
          disabled={!ready}
          aria-label="Desmontar"
          title="Desmontar"
          onClick={() => {
            setTip(null);
            if (mode === "explosion") setMode("real");
            engine.current?.undo();
          }}
        >
          <Undo2 size={18} />
          <span>Desmontar</span>
        </button>
      </div>
      <ol
        className="steps"
        ref={line}
        style={{ "--n": steps.length } as CSSProperties}
      >
        {steps.map(([title], i) => (
          <li key={title} style={{ "--i": i } as CSSProperties}>
            <button
              aria-pressed={i === current}
              onClick={() => {
                setTip(null);
                if (mode === "explosion") setMode("real");
                setStep(i);
                if (loading.current) asked.current = i;
                else engine.current?.go(i);
              }}
            >
              <b>{title}</b>
            </button>
          </li>
        ))}
      </ol>
      <p className="now">
        <b>{steps[current][0]}</b> <span>{steps[current][1]}</span>
      </p>
    </div>
  );
}
