"use client";
import { usePlayback } from "./playback";
import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export function Film({ name, label }: { name: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [moving, set] = useState(false);
  const playback = usePlayback(ref);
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
        onClick={playback.toggle}
      >
        {moving ? <Pause /> : <Play />}
      </button>
    </div>
  );
}
