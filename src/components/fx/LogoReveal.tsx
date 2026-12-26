import { useEffect, useRef, useState } from "react";
import AceMark, { MARK_BOX } from "@/components/fx/AceMark";
import { LOGO_SEEN, useStill } from "@/lib/motion";
import { storage } from "@/lib/utils";

/**
 * Effect 04. The real club logo, traced to strokes and drawn in under two seconds.
 * Any key, tap or scroll skips it. Decorative: the page behind it is already loaded.
 */
export default function LogoReveal({ onDone }: { onDone: () => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const still = useStill();
  const [leaving, setLeaving] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    storage.set("sessionStorage", LOGO_SEEN, "1");
    if (still) return done.current();

    svg.current!.querySelectorAll<SVGGeometryElement>("path, [data-ring]").forEach((p, i) => {
      const length = p.getTotalLength();
      p.animate(
        [{ strokeDasharray: length, strokeDashoffset: length }, { strokeDasharray: length, strokeDashoffset: 0 }],
        { duration: 800, delay: Math.min(i * 18, 450), easing: "cubic-bezier(.65,0,.2,1)", fill: "backwards" },
      );
    });
    svg.current!.querySelectorAll("[data-fill]").forEach((g) =>
      g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 900, fill: "backwards" }),
    );

    const finish = () => {
      setLeaving(true);
      done.current();
    };
    const timer = setTimeout(finish, 1500);
    const skips = ["keydown", "pointerdown", "wheel", "touchmove"] as const;
    skips.forEach((n) => window.addEventListener(n, finish, { once: true, passive: true }));
    return () => {
      clearTimeout(timer);
      skips.forEach((n) => window.removeEventListener(n, finish));
    };
  }, [still]);

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[350] flex items-center justify-center bg-background transition-opacity duration-300 ${leaving ? "pointer-events-none opacity-0" : ""}`}
    >
      <svg
        ref={svg}
        viewBox={MARK_BOX}
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
        className="w-[min(62vw,340px)] text-foreground"
      >
        <AceMark />
      </svg>
    </div>
  );
}
