import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";
import { storage } from "@/lib/utils";

export const EASE = [0.22, 1, 0.36, 1] as const;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const stillQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const PAUSED = "ace-motion-paused";
let paused = storage.get("localStorage", PAUSED) === "1";
const listeners = new Set<() => void>();

/** True when the device asks for reduced motion, or the visitor paused animations in the footer. */
export const isStill = () => document.documentElement.hasAttribute("data-still");

function update() {
  document.documentElement.toggleAttribute("data-still", stillQuery.matches || paused);
  listeners.forEach((notify) => notify());
}
update();
stillQuery.addEventListener("change", update);

/** The visitor's own switch. The device setting always wins: with it on, animations stay off. */
export function pauseMotion(on: boolean) {
  paused = on;
  storage.set("localStorage", PAUSED, on ? "1" : "0");
  update();
}
export const deviceIsStill = () => stillQuery.matches;

/** isStill, kept up to date. Every effect then shows its finished still frame. */
export const useStill = () =>
  useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    isStill,
  );

export const LOGO_SEEN = "ace-logo-reveal";

/** First visit this session, on Home, without reduced motion and without a deep link to a section. */
export const shouldRevealLogo = () => !storage.get("sessionStorage", LOGO_SEEN) && !location.hash && !isStill();

/** Last known pointer position in viewport pixels; far off-screen until the pointer moves. */
export const pointer = { x: -1e5, y: -1e5 };
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    },
    { passive: true },
  );
}

/** Runs `frame(seconds)` every animation frame while `ref` is on screen. Never runs under reduced motion. */
export function useFrame(ref: RefObject<Element>, frame: (t: number) => void) {
  const latest = useRef(frame);
  latest.current = frame;
  const still = useStill();

  useEffect(() => {
    if (still || !ref.current) return;
    let raf = 0;
    const tick = (ms: number) => {
      if (!ref.current) return; // the page was left between two frames
      latest.current(ms / 1000);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ref, still]);
}
