"use client";
import { useEffect, useRef, type RefObject } from "react";
export function usePlayback(ref: RefObject<HTMLVideoElement | null>) {
  const choice = useRef<boolean | null>(null);
  useEffect(() => {
    const v = ref.current!;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function sync() {
      const full = document.fullscreenElement === v;
      if (
        !document.hidden &&
        (visible || full) &&
        (choice.current ?? !mq.matches)
      )
        v.play().catch(() => {});
      else v.pause();
    }
    function preference() {
      choice.current = null;
      sync();
    }
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    watch.observe(v);
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("fullscreenchange", sync);
    mq.addEventListener("change", preference);
    return () => {
      watch.disconnect();
      mq.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", sync);
      document.removeEventListener("fullscreenchange", sync);
      v.pause();
    };
  }, [ref]);
  return {
    toggle() {
      const v = ref.current!;
      choice.current = v.paused;
      if (v.paused) v.play().catch(() => {});
      else v.pause();
    },
    seek(time: number) {
      const v = ref.current!;
      v.currentTime = time;
      if (
        choice.current ??
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        v.play().catch(() => {});
    },
  };
}
