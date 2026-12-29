"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, Rotate3d } from "lucide-react";
import { models, type ModelName } from "./pasos";
import type { Scene3D } from "./modelos";

type Engine = {
  load: (name: ModelName) => void;
  go: (step: number) => void;
  run: (on: boolean) => void;
  stop: () => void;
};

async function start(
  canvas: HTMLCanvasElement,
  first: ModelName,
  still: boolean,
  onStep: (step: number) => void,
  onReady: () => void,
): Promise<Engine> {
  const [T, { OrbitControls }, { RoomEnvironment }, { build }] =
    await Promise.all([
      import("three"),
      import("three/examples/jsm/controls/OrbitControls.js"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
      import("./modelos"),
    ]);
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  let ratio = Math.min(devicePixelRatio, 2),
    pace = 16,
    shown = 0;
  gl.setPixelRatio(ratio);
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.05;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(30, 1, 0.1, 300);
  const pmrem = new T.PMREMGenerator(gl);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.75;
  const sun = new T.DirectionalLight(0xffffff, 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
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
    name = first,
    p = 0,
    step = 0,
    hold = 0,
    auto = !still,
    on = false,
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
    model?.update(p, performance.now() / 1000);
    gl.render(scene, camera);
  };
  const loop = (now: number) => {
    if (!on) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const target = step + 1;
    const before = p;
    if (p < target) p = Math.min(target, p + dt * 0.55);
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
    frame = requestAnimationFrame(loop);
  };
  const engine: Engine = {
    load(next) {
      if (model) {
        scene.remove(model.group);
        model.dispose();
      }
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
    go(next) {
      auto = false;
      hold = 0;
      step = next;
      p = still ? next + 1 : next;
      onStep(next);
      if (!on || still) draw();
    },
    run(value) {
      if (value === on) return;
      on = value;
      last = performance.now();
      if (on) frame = requestAnimationFrame(loop);
      else cancelAnimationFrame(frame);
    },
    stop() {
      on = false;
      cancelAnimationFrame(frame);
      size.disconnect();
      controls.dispose();
      model?.dispose();
      env.dispose();
      pmrem.dispose();
      floor.geometry.dispose();
      floor.material.dispose();
      gl.dispose();
    },
  };
  const size = new ResizeObserver(fit);
  size.observe(canvas);
  engine.load(first);
  onReady();
  return engine;
}

export function Model({ name }: { name: ModelName }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const wanted = useRef(name);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(true);
  const paused = useRef(false);
  const { steps, label } = models[name];
  useEffect(() => {
    const el = canvas.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gone = false,
      starting = false,
      visible = false;
    const sync = () =>
      engine.current?.run(visible && !paused.current && !document.hidden);
    const watch = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !starting) {
          starting = true;
          start(el, wanted.current, still, setStep, () => setReady(true))
            .then((made) => {
              if (gone) return made.stop();
              engine.current = made;
              made.load(wanted.current);
              sync();
            })
            .catch(() => setPlaying(false)); // sin WebGL queda la imagen fija
        }
        sync();
      },
      { rootMargin: "150px" },
    );
    watch.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      gone = true;
      watch.disconnect();
      document.removeEventListener("visibilitychange", sync);
      engine.current?.stop();
      engine.current = null;
    };
  }, []);
  useEffect(() => {
    if (wanted.current === name) return;
    wanted.current = name;
    engine.current?.load(name);
  }, [name]);
  const current = Math.min(step, steps.length - 1);
  return (
    <div className="model" data-model={name} data-ready={ready}>
      <div className="stage">
        {!ready && (
          <Image src={`/modelos/${name}.webp`} alt="" fill unoptimized />
        )}
        <canvas
          ref={canvas}
          role="img"
          aria-label={`Modelo 3D: ${label}. ${steps[current][0]}`}
        />
        <span className="hint">
          <Rotate3d size={17} /> Arrastra para girar
        </span>
        <button
          className="modelPlay"
          aria-label={playing ? "Pausar modelo" : "Reanudar modelo"}
          onClick={() => {
            paused.current = playing;
            setPlaying(!playing);
            engine.current?.run(!playing);
          }}
        >
          {playing ? <Pause size={17} /> : <Play size={17} />}
        </button>
      </div>
      <ol className="steps">
        {steps.map(([title, text], i) => (
          <li key={title}>
            <button
              aria-pressed={i === current}
              onClick={() => {
                paused.current = false;
                setPlaying(true);
                engine.current?.go(i);
                engine.current?.run(true);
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
