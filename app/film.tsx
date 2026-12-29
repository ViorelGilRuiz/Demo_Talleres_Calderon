"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export function Film({ name, label }: { name: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [moving, set] = useState(false);
  const stopped = useRef(false);
  useEffect(() => {
    const v = ref.current!,
      mq = matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      if (mq.matches || stopped.current) v.pause();
      else v.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) v.pause();
      else update();
    });
    observer.observe(v);
    mq.addEventListener("change", update);
    return () => {
      observer.disconnect();
      mq.removeEventListener("change", update);
    };
  }, []);
  return (
    <div className="filmArt">
      <video
        muted
        playsInline
        loop
        ref={ref}
        onPlay={() => set(true)}
        onPause={() => set(false)}
        preload="none"
        poster={"/videos/" + name + ".jpg"}
        aria-label={label + " en Talleres Calderón, vídeo sin sonido"}
      >
        <source src={"/videos/" + name + ".mp4"} type="video/mp4" />
      </video>
      <button
        className="round"
        aria-label={moving ? "Pausar vídeo" : "Reproducir vídeo"}
        onClick={() => {
          const v = ref.current!;
          if (v.paused) v.play().catch(() => {});
          else v.pause();
        }}
      >
        {moving ? <Pause /> : <Play />}
      </button>
    </div>
  );
}
