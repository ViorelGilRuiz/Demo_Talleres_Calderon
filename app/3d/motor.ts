// Motor del visor: tiempo de montaje, cámara, modos de vista y dibujo bajo demanda.
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { build } from ".";
import type { ModelName } from "../pasos";
import { fit, facing, lens, plan } from "./encuadre";
import { studio } from "./estudio";
import { ease, lerp, type Scene3D, type Shot, type V } from "./kit";
import { materials } from "./materiales";

export type Mode = "real" | "tecnico" | "explosion";
export type View = "iso" | "frente" | "lado" | "planta";
export type Spot = { x: number; y: number; show: boolean; behind: boolean };
type Hooks = {
  /** Avance del montaje, entre 0 y el número de fases */
  progress: (p: number, step: number) => void;
  playing: (on: boolean) => void;
  spots: (list: Spot[]) => void;
  /** La imagen está terminada y nada se mueve */
  calm: (on: boolean) => void;
};
/** Segundos que dura el montaje de una fase y pausa entre fases. */
const STEP = 3.1,
  REST = 0.55;
/** Cede el turno para que la página siga respondiendo entre tareas largas. */
const breathe = () => new Promise<void>((done) => setTimeout(done));

export async function motor(
  canvas: HTMLCanvasElement,
  { still, hooks }: { still: boolean; hooks: Hooks },
) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) throw Error("WebGL2");
  // Sin tarjeta gráfica el modelo se muestra completo y quieto, sin sombras
  const info = context.getExtension("WEBGL_debug_renderer_info");
  const soft = /swiftshader|llvmpipe|software|basic render/i.test(
    String(
      context.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? context.RENDERER),
    ),
  );
  still ||= soft;
  const small = canvas.clientWidth < 600;
  const s = studio(canvas, {
    soft,
    shadow: small ? 1536 : 2048,
    samples: small ? 48 : 72,
  });
  const { gl, scene, camera } = s;
  let ratio = soft ? 0.8 : Math.min(devicePixelRatio, small ? 1.6 : 2);
  gl.setPixelRatio(ratio);
  await breathe();
  s.light();
  await breathe();
  const lab = await materials(breathe);
  await breathe();

  // La rueda desplaza la página; acerca con Ctrl o a pantalla completa
  let full = false;
  const wheel = (e: WheelEvent) => {
    if (!full && !e.ctrlKey && !e.metaKey) e.stopImmediatePropagation();
  };
  canvas.addEventListener("wheel", wheel, { capture: true, passive: true });
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !still;
  controls.dampingFactor = 0.075;
  controls.rotateSpeed = 0.75;
  controls.zoomSpeed = 0.9;
  controls.zoomToCursor = true;
  controls.maxPolarAngle = 1.545;
  canvas.style.touchAction = "pan-y";

  let model: Scene3D | undefined,
    count = 1,
    p = 0,
    step = 0,
    /** 1 monta, -1 desmonta, 0 quieto */
    way = 0,
    /** Dónde termina el movimiento actual */
    goal = 0,
    wait = 0,
    boom = 0,
    boomTo = 0,
    mode: Mode = "real",
    /** La persona ha movido la cámara: ya no se cambia sola */
    held = false,
    visible = false,
    quiet = true,
    frame = 0,
    last = 0,
    dirty = true,
    /** Milisegundos sin movimiento, y fundido hacia la imagen limpia */
    rest = 0,
    fade = 0,
    settled = false,
    pace = 16,
    before: Shot | undefined,
    turn = 0;
  type Pose = { target: T.Vector3; orbit: T.Spherical };
  let tween: { from: Pose; to: Pose; t: number; time: number } | undefined;

  const pose = (shot: Shot): Pose => {
    const target = new T.Vector3(...shot.to);
    return {
      target,
      orbit: new T.Spherical().setFromVector3(
        new T.Vector3(...shot.from).sub(target),
      ),
    };
  };
  const here = (): Shot => ({
    from: camera.position.toArray() as V,
    to: controls.target.toArray() as V,
  });
  const place = ({ target, orbit }: Pose) => {
    controls.target.copy(target);
    camera.position.setFromSpherical(orbit).add(target);
    camera.lookAt(target);
  };
  const fly = (shot: Shot, time = 1.15) => {
    const to = pose(shot),
      from = pose(here());
    // Gira siempre por el camino corto
    const turn = to.orbit.theta - from.orbit.theta;
    to.orbit.theta -= Math.round(turn / (Math.PI * 2)) * Math.PI * 2;
    if (still) {
      tween = undefined;
      place(to);
    } else tween = { from, to, t: 0, time };
    wake();
  };
  const whole = (dir?: V) =>
    fit(model!.outline(boomTo), dir ?? facing(model!), camera.aspect);
  /** Encuadre de una fase, algo más lejos si la pantalla es estrecha. */
  const stepShot = (i: number): Shot => {
    const shot = model!.shots[i];
    if (!shot) return whole();
    const k = Math.max(1, Math.pow(1.35 / camera.aspect, 0.55));
    return {
      from: shot.from.map((x, j) => shot.to[j] + (x - shot.to[j]) * k) as V,
      to: shot.to,
    };
  };
  const follow = (i: number) => {
    if (!held && !before) fly(stepShot(i), 1.5);
  };
  const limits = () => {
    const home = whole(),
      d = new T.Vector3(...home.from).distanceTo(new T.Vector3(...home.to));
    controls.minDistance = d * 0.07;
    controls.maxDistance = d * 1.9;
    camera.near = d * 0.012;
    camera.far = d * 14;
    camera.updateProjectionMatrix();
  };
  const lights = () => {
    s.frame(facing(model!), model!.outline(boomTo), model!.ground);
  };
  controls.addEventListener("start", () => {
    held = true;
    tween = undefined;
    wake();
  });
  controls.addEventListener("change", () => {
    dirty = true;
    wake();
  });

  // Puntos de información
  const ray = new T.Raycaster(),
    v = new T.Vector3();
  const spots = (check: boolean) => {
    if (!model) return;
    const list: Spot[] = model.tips.map((tip) => {
      v.set(...tip.at);
      const far = v.distanceTo(camera.position);
      let behind = false;
      const show = !way && boom < 0.01 && p >= tip.step + 0.98;
      if (check && show) {
        ray.set(camera.position, v.clone().sub(camera.position).normalize());
        ray.near = camera.near;
        ray.far = far * 0.985;
        const solid: T.Object3D[] = [];
        model!.group.traverse((o) => {
          const m = o as T.InstancedMesh;
          if (!m.isMesh || !m.visible) return;
          if (m.isInstancedMesh) m.boundingSphere = null;
          solid.push(m);
        });
        behind = ray.intersectObjects(solid, false).length > 0;
      }
      v.project(camera);
      return {
        x: (v.x + 1) / 2,
        y: (1 - v.y) / 2,
        show: show && Math.abs(v.x) < 0.97 && Math.abs(v.y) < 0.95,
        behind,
      };
    });
    hooks.spots(list);
  };

  const report = () => hooks.progress(p, step);
  const halt = () => {
    if (!way) return;
    way = 0;
    hooks.playing(false);
  };
  const loop = (now: number) => {
    frame = 0;
    if (!visible || !model || quiet) return;
    const gap = now - last,
      dt = Math.min(0.05, gap / 1000);
    last = now;
    let moving = false;
    if (way) {
      moving = true;
      if (wait > 0) wait -= dt;
      else {
        const old = p;
        // El montaje dura lo mismo aunque el equipo dibuje pocos fotogramas
        p += (way * Math.min(gap, 250)) / 1000 / (way > 0 ? STEP : STEP * 0.42);
        const mark =
          way > 0 ? Math.floor(old + 1e-6) + 1 : Math.ceil(old - 1e-6) - 1;
        if ((p - mark) * way >= 0) {
          p = mark;
          if ((mark - goal) * way >= 0) {
            p = goal;
            halt();
            // Terminado: la cámara vuelve a mostrar el conjunto
            if (p === count && !held && !before) fly(whole(), 1.4);
          } else {
            wait = way > 0 ? REST : 0;
            step = way > 0 ? mark : mark - 1;
            if (way > 0) follow(step);
          }
        }
        report();
      }
      dirty = true;
    }
    if (boom !== boomTo) {
      moving = true;
      const k = dt / 1.1;
      boom =
        boomTo > boom ? Math.min(boomTo, boom + k) : Math.max(boomTo, boom - k);
      dirty = true;
    }
    if (tween) {
      moving = true;
      tween.t = Math.min(1, tween.t + dt / tween.time);
      const k = ease(tween.t),
        { from, to } = tween;
      place({
        target: from.target.clone().lerp(to.target, k),
        orbit: new T.Spherical(
          Math.exp(
            lerp(Math.log(from.orbit.radius), Math.log(to.orbit.radius), k),
          ),
          lerp(from.orbit.phi, to.orbit.phi, k),
          lerp(from.orbit.theta, to.orbit.theta, k),
        ),
      });
      if (tween.t >= 1) tween = undefined;
      dirty = true;
    } else if (controls.update(dt)) moving = dirty = true;
    if (dirty) {
      dirty = false;
      rest = fade = 0;
      settled = false;
      s.reset();
      model.update(p, ease(boom), now / 1000);
      s.live();
      spots(false);
      if (moving && gap < 400) {
        pace = pace * 0.9 + gap * 0.1;
        // En equipos lentos baja la resolución antes que la fluidez
        if (pace > 42 && ratio > 0.7) {
          ratio = Math.max(0.7, ratio * 0.75);
          pace = 16;
          gl.setPixelRatio(ratio);
          size();
        }
      }
    } else if (!settled && !soft) {
      // Quieto: se acumulan tomas y se funde a la imagen limpia
      rest += gap;
      if (rest > 90 && s.sample()) {
        fade = still ? 1 : Math.min(1, fade + dt / 0.28);
        if (fade < 1) s.live();
        else gl.clear();
        s.reveal(fade);
        if (fade >= 1) {
          settled = true;
          spots(true);
        }
      }
    } else if (!settled) {
      settled = true;
      spots(true);
    }
    if (moving || !settled || dirty) wake();
    else hooks.calm(true);
  };
  function wake() {
    if (frame || !visible) return;
    if (settled) {
      last = performance.now();
      hooks.calm(false);
    }
    frame = requestAnimationFrame(loop);
  }
  let wide = 0,
    tall = 0;
  function size() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    gl.setSize(w, h, false);
    const changed = w !== wide || h !== tall;
    wide = w;
    tall = h;
    camera.aspect = w / h;
    camera.fov = lens(camera.aspect);
    camera.updateProjectionMatrix();
    if (model && changed) {
      limits();
      if (!held && !before && !tween)
        place(pose(way ? stepShot(step) : whole()));
    }
    dirty = true;
    wake();
  }
  const watch = new ResizeObserver(size);

  const start = (from: number, to: number) => {
    if (boomTo) engine.mode("real");
    p = from;
    goal = to;
    way = Math.sign(to - from);
    wait = 0;
    step = Math.min(
      count - 1,
      way > 0 ? Math.floor(from + 1e-6) : Math.ceil(from) - 1,
    );
    last = performance.now();
    settled = false;
    if (still) {
      // Movimiento reducido: se muestra el resultado de la fase
      p = goal;
      step = Math.max(0, goal - 1);
      way = 0;
    }
    hooks.playing(way !== 0);
    report();
    dirty = true;
    wake();
  };
  const engine = {
    soft,
    /** Prepara un modelo; ya terminado, o vacío si va a montarse solo. */
    async load(name: ModelName, steps: number, intro: boolean) {
      // Si se pide otro modelo antes de acabar, este se descarta
      const mine = ++turn;
      quiet = true;
      hooks.calm(false);
      halt();
      await breathe();
      if (mine !== turn) return;
      const next = build(name, lab);
      await breathe();
      if (mine !== turn) return next.dispose();
      next.outline(0);
      if (model) {
        scene.remove(model.group);
        model.dispose();
      }
      model = next;
      count = steps;
      scene.add(model.group);
      model.mode(mode === "tecnico");
      if (mode === "explosion") mode = "real";
      boom = boomTo = 0;
      held = false;
      before = tween = undefined;
      p = intro && !still ? 0 : count;
      step = Math.max(0, Math.ceil(p) - 1);
      size();
      limits();
      lights();
      place(pose(intro && !still ? stepShot(0) : whole()));
      // Se compila con todas las piezas a la vista
      model.update(count, 0, 0);
      await breathe();
      await gl.compileAsync(scene, camera);
      await breathe();
      if (mine !== turn) return;
      model.update(p, 0, 0);
      quiet = false;
      dirty = true;
      settled = false;
      report();
      wake();
    },
    visible(on: boolean) {
      visible = on;
      last = performance.now();
      if (on) {
        dirty = true;
        wake();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    play() {
      engine.close();
      const from = p >= count ? 0 : p;
      if (!held) fly(stepShot(Math.floor(from)), 1);
      if (still) start(Math.floor(from), Math.min(count, Math.floor(from) + 1));
      else start(from, count);
    },
    pause: halt,
    /** Monta una sola fase. */
    go(i: number) {
      engine.close();
      start(i, i + 1);
      follow(i);
    },
    undo() {
      engine.close();
      if (!held) fly(whole(), 1);
      start(p, 0);
    },
    mode(next: Mode) {
      if (!model || next === mode) return;
      const boomed = next === "explosion";
      engine.close();
      model.mode(next === "tecnico");
      s.plain(next === "tecnico");
      if (boomed) {
        halt();
        p = count;
        step = count - 1;
        report();
      }
      const change = (boomTo === 1) !== boomed;
      mode = next;
      boomTo = boomed ? 1 : 0;
      if (still) boom = boomTo;
      if (change) {
        lights();
        limits();
        if (!held || boomed) {
          held = false;
          fly(whole(), 1.1);
        }
      }
      dirty = true;
      wake();
    },
    view(name: View) {
      if (!model) return;
      engine.close(false);
      // Al elegir vista, el modelo queda ahí
      held = name !== "iso";
      fly(whole(name === "iso" ? undefined : plan(model, name)));
    },
    zoom(k: number) {
      const { from, to } = here(),
        a = new T.Vector3(...from),
        b = new T.Vector3(...to);
      const d = T.MathUtils.clamp(
        a.distanceTo(b) * k,
        controls.minDistance,
        controls.maxDistance,
      );
      held = true;
      fly({ from: a.sub(b).setLength(d).add(b).toArray() as V, to }, 0.35);
    },
    rotate(turn: number, lift = 0) {
      const { target, orbit } = pose(
        tween
          ? {
              from: camera.position.toArray() as V,
              to: controls.target.toArray() as V,
            }
          : here(),
      );
      orbit.theta += turn;
      orbit.phi = T.MathUtils.clamp(
        orbit.phi + lift,
        0.01,
        controls.maxPolarAngle,
      );
      held = true;
      const from = new T.Vector3().setFromSpherical(orbit).add(target);
      fly({ from: from.toArray() as V, to: target.toArray() as V }, 0.35);
    },
    /** Se acerca a una pieza sin cambiar el lado desde el que se mira. */
    look(i: number) {
      if (!model) return;
      const { from, to } = here(),
        home = whole();
      before ??= { from, to };
      const at = new T.Vector3(...model.tips[i].at),
        dir = new T.Vector3(...from).sub(new T.Vector3(...to));
      const full = new T.Vector3(...home.from).distanceTo(
        new T.Vector3(...home.to),
      );
      dir.setLength(Math.min(dir.length(), full * 0.36));
      fly({ from: at.clone().add(dir).toArray() as V, to: at.toArray() as V });
    },
    close(back = true) {
      if (before && back) fly(before);
      before = undefined;
    },
    full(on: boolean) {
      full = on;
      canvas.style.touchAction = on ? "none" : "pan-y";
    },
    stop() {
      visible = false;
      cancelAnimationFrame(frame);
      watch.disconnect();
      controls.dispose();
      canvas.removeEventListener("wheel", wheel, { capture: true });
      model?.dispose();
      lab.dispose();
      s.dispose();
    },
  };
  watch.observe(canvas);
  return engine;
}
export type Engine = Awaited<ReturnType<typeof motor>>;
