"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, Rotate3d } from "lucide-react";
import { models, type ModelName } from "./pasos";
import type { Scene3D } from "./modelos";

type Engine = {
  prepare: (name: ModelName) => Promise<void>;
  load: (name: ModelName) => void;
  go: (step: number) => void;
  run: (on: boolean) => void;
  rotate: (direction: number) => void;
  stop: () => void;
  soft: boolean;
};

/** Cede el turno para que la página siga respondiendo entre tareas largas. */
const breathe = () => new Promise((done) => setTimeout(done));

async function start(
  canvas: HTMLCanvasElement,

  still: boolean,
  onStep: (step: number) => void,
): Promise<Engine> {
  const [T, { OrbitControls }, { RoomEnvironment }, { build }] =
    await Promise.all([
      import("three"),
      import("three/examples/jsm/controls/OrbitControls.js"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
      import("./modelos"),
    ]);
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true });
  if (!context) throw Error("WebGL2");
  // Sin tarjeta gráfica el modelo se muestra completo y quieto, sin sombras
  const info = context.getExtension("WEBGL_debug_renderer_info");
  const soft = /swiftshader|llvmpipe|software|basic render/i.test(
    String(
      context.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? context.RENDERER),
    ),
  );
  still ||= soft;
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  let ratio = Math.min(devicePixelRatio, canvas.clientWidth < 600 ? 1.5 : 2),
    pace = 16,
    shown = 0;
  if (soft) ratio = 0.8;
  gl.setPixelRatio(ratio);
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.05;
  gl.shadowMap.enabled = !soft;
  gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.1, 300);
  await breathe();
  const pmrem = new T.PMREMGenerator(gl);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  room.dispose();
  await breathe();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.75;
  const sun = new T.DirectionalLight(0xffffff, 2.3);
  sun.castShadow = true;
  const resolution = canvas.clientWidth < 600 ? 1024 : 2048;
  sun.shadow.mapSize.set(resolution, resolution);
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  const floor = new T.Mesh(
    new T.PlaneGeometry(400, 400),
    new T.ShadowMaterial({ color: 0x06264a, opacity: 0.2 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = controls.enablePan = false;
  controls.enableDamping = true;
  controls.minPolarAngle = 0.5;
  controls.maxPolarAngle = 1.5;
  controls.autoRotate = !still;
  controls.autoRotateSpeed = 0.55;
  canvas.style.touchAction = "pan-y"; // el dedo sigue desplazando la página
  controls.addEventListener("start", () => {
    controls.autoRotate = false;
  });

  let model: Scene3D | undefined,
    name: ModelName = "nave",
    p = 0,
    step = 0,
    hold = 0,
    auto = !still,
    on = false,
    quiet = true, // hasta compilar los materiales no se dibuja
    once = false, // reproduce solo el paso elegido
    startedAt = 0,
    frame = 0,
    last = 0;
  const fit = () => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    gl.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = 30 * Math.max(1, Math.pow(1.5 / camera.aspect, 0.72));
    camera.updateProjectionMatrix();
    draw();
  };
  const draw = () => {
    if (quiet) return;
    model?.update(p, performance.now() / 1000);
    gl.render(scene, camera);
  };
  controls.addEventListener("change", () => {
    if (!on && model) draw();
  });
  const loop = (now: number) => {
    if (!on && !once) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const target = step + 1;
    const before = p;
    // El paso manual dura lo mismo aunque el dispositivo dibuje pocos fotogramas.
    if (once) p = step + Math.min(1, Math.max(0, now - startedAt) / 1800);
    else if (p < target) p = Math.min(target, p + dt * 0.55);
    else if (
      auto &&
      (hold += dt) > (step === models[name].steps.length - 1 ? 4 : 1.1)
    ) {
      hold = 0;
      step = (step + 1) % models[name].steps.length;
      if (!step) p = 0;
      onStep(step);
    }
    // Dibuja solo si algo se ha movido
    if (controls.update(dt) || p !== before || (name === "torno" && !still)) {
      draw();
      pace = pace * 0.9 + (now - shown < 400 ? now - shown : 16) * 0.1;
      shown = now;
      // En equipos lentos baja la resolución antes que la fluidez
      if (pace > 45 && ratio > 0.7) {
        ratio = Math.max(0.7, ratio * 0.7);
        pace = 16;
        gl.setPixelRatio(ratio);
        fit();
      }
    }
    if (once && p >= target) once = false;
    if (on || once) frame = requestAnimationFrame(loop);
  };
  const engine: Engine = {
    soft,
    load(next) {
      if (model) {
        scene.remove(model.group);
        model.dispose();
      }
      once = false;
      name = next;
      model = build(next);
      scene.add(model.group);
      const { from, to } = model.view;
      controls.target.set(...to);
      camera.position.set(...from);
      const size = camera.position.distanceTo(controls.target);
      sun.position.set(
        to[0] - size * 0.35,
        to[1] + size * 0.9,
        to[2] + size * 0.45 * Math.sign(from[2]),
      );
      sun.target.position.set(...to);
      const r = size * 0.52;
      Object.assign(sun.shadow.camera, {
        left: -r,
        right: r,
        top: r,
        bottom: -r,
        near: 0.1,
        far: size * 3,
      });
      sun.shadow.camera.updateProjectionMatrix();
      floor.position.y =
        next === "union"
          ? -3.4
          : next === "nave"
            ? -0.41
            : next === "marquesina" || next === "escalera"
              ? -0.21
              : -0.01;
      hold = 0;
      auto = !still;
      controls.autoRotate = !still;
      step = still ? models[next].steps.length - 1 : 0;
      p = still ? step + 1 : 0;
      onStep(step);
      controls.update();
      fit();
    },
    async prepare(first) {
      engine.load(first);
      await breathe();
      await gl.compileAsync(scene, camera);
      await breathe();
      quiet = false;
      draw();
    },
    rotate(direction) {
      controls.autoRotate = false;
      camera.position
        .sub(controls.target)
        .applyAxisAngle(new T.Vector3(0, 1, 0), (direction * Math.PI) / 12)
        .add(controls.target);
      controls.update();
      draw();
    },
    go(next) {
      auto = false;
      hold = 0;
      step = next;
      onStep(next);
      p = still ? next + 1 : next;
      if (still) return draw();
      once = true;
      startedAt = last = performance.now();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(loop);
    },
    run(value) {
      if (value === on) return;
      on = value;
      once = false;
      controls.enableDamping = value;
      controls.autoRotate = value && !still;
      if (value) auto = true;
      last = performance.now();
      if (on) frame = requestAnimationFrame(loop);
      else cancelAnimationFrame(frame);
    },
    stop() {
      on = once = false;
      cancelAnimationFrame(frame);
      size.disconnect();
      controls.dispose();
      model?.dispose();
      env.dispose();
      pmrem.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
      sun.shadow.dispose();
      gl.dispose();
    },
  };
  const size = new ResizeObserver(fit);
  size.observe(canvas);

  return engine;
}

export function Model({ name }: { name: ModelName }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const wanted = useRef(name);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, fail] = useState(false);
  const paused = useRef(false),
    visible = useRef(false),
    pending = useRef<number | null>(null);
  const { steps, label } = models[name];
  function sync() {
    const active = !paused.current && visible.current && !document.hidden;
    engine.current?.run(active);
    setPlaying(!!engine.current && active);
  }
  useEffect(() => {
    const el = canvas.current!,
      mq = matchMedia("(prefers-reduced-motion: reduce)");
    let gone = false,
      starting = false;
    paused.current = mq.matches;
    const motion = () => {
      paused.current = mq.matches;
      sync();
    };
    const lost = () => {
      engine.current?.stop();
      engine.current = null;
      fail(true);
      setReady(false);
      setPlaying(false);
    };
    const watch = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (visible.current && !starting) {
        starting = true;
        start(el, mq.matches, setStep)
          .then(async (made) => {
            if (gone) return made.stop();
            const first = wanted.current;
            await made.prepare(first);
            if (gone) return made.stop();
            engine.current = made;
            if (made.soft) paused.current = true;
            if (wanted.current !== first) made.load(wanted.current);
            if (pending.current !== null) made.go(pending.current);
            setReady(true);
            sync();
          })
          .catch(() => {
            if (!gone) lost();
          });
      }
      sync();
    });
    watch.observe(el);
    document.addEventListener("visibilitychange", sync);
    mq.addEventListener("change", motion);
    el.addEventListener("webglcontextlost", lost);
    return () => {
      gone = true;
      watch.disconnect();
      document.removeEventListener("visibilitychange", sync);
      mq.removeEventListener("change", motion);
      el.removeEventListener("webglcontextlost", lost);
      engine.current?.stop();
      engine.current = null;
    };
  }, []);
  useEffect(() => {
    if (wanted.current === name) return;
    wanted.current = name;
    pending.current = null;
    setStep(0);
    engine.current?.load(name);
    if (paused.current) engine.current?.go(steps.length - 1);
    sync();
  }, [name, steps.length]);
  const current = Math.min(step, steps.length - 1);
  return (
    <div className="model" data-model={name} data-ready={ready}>
      <div className="stage">
        {!ready && (
          <Image src={`/modelos/${name}.webp`} alt={label} fill unoptimized />
        )}
        <canvas
          ref={canvas}
          aria-hidden={!ready}
          tabIndex={ready ? 0 : -1}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              engine.current?.rotate(e.key === "ArrowLeft" ? -1 : 1);
            }
          }}
          role="img"
          aria-label={`Modelo 3D: ${label}. ${steps[current][0]}`}
        />
        {failed && <span className="hint">Vista estática</span>}
        {ready && (
          <>
            <span className="hint">
              <Rotate3d size={17} /> Arrastra o usa ← →
            </span>
            <button
              className="modelPlay"
              aria-label={playing ? "Pausar modelo" : "Reanudar modelo"}
              onClick={() => {
                paused.current = playing;
                sync();
              }}
            >
              {playing ? <Pause size={17} /> : <Play size={17} />}
            </button>
          </>
        )}
      </div>
      <ol className="steps">
        {steps.map(([title, text], i) => (
          <li key={title}>
            <button
              aria-pressed={i === current}
              onClick={() => {
                paused.current = true;
                pending.current = i;
                sync();
                setStep(i);
                engine.current?.go(i);
              }}
            >
              <b>{title}</b>
              <span>{text}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
