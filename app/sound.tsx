"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Volume2, VolumeX } from "lucide-react";
export function Sound({
  video,
}: {
  video: RefObject<HTMLVideoElement | null>;
}) {
  const [enabled, set] = useState(false);
  const audible = useRef(false);
  const fade = useRef<(on: boolean) => void>(() => {});
  useEffect(() => {
    const v = video.current!;
    let visible = true,
      frame = 0;
    function ramp(on: boolean) {
      cancelAnimationFrame(frame);
      const start = performance.now(),
        initial = v.muted ? 0 : v.volume;
      const target = on ? 0.72 : 0;
      if (on) {
        v.volume = initial;
        v.muted = false;
      }
      function step(now: number) {
        const f = Math.max(0, Math.min(1, (now - start) / 350));
        v.volume = initial + (target - initial) * f;
        if (f < 1) frame = requestAnimationFrame(step);
        else if (!on) v.muted = true;
      }
      frame = requestAnimationFrame(step);
    }
    fade.current = ramp;
    function sync() {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        v.muted = true;
        return;
      }
      if (audible.current) ramp(visible || document.fullscreenElement === v);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.2;
        sync();
      },
      { threshold: [0, 0.2] },
    );
    observer.observe(v);
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("fullscreenchange", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("fullscreenchange", sync);
    };
  }, [video]);
  const label = enabled ? "Silenciar música" : "Activar música";
  return (
    <button
      type="button"
      className="musicSwitch"
      aria-label={label}
      title={label}
      aria-pressed={enabled}
      onClick={() => {
        const v = video.current!;
        audible.current = !enabled;
        set(!enabled);
        fade.current(!enabled);
        if (!enabled && v.paused)
          v.play().catch(() => {
            audible.current = false;
            set(false);
            v.muted = true;
          });
      }}
    >
      {enabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
      <b>Música</b>
    </button>
  );
}
