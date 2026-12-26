import { useRef, type ReactNode } from "react";
import { clamp01, pointer, useFrame } from "@/lib/motion";

/** How far each outline sits from the one in front: x, y, z in px, then rotateY and rotateZ in degrees. */
const [dx, dy, dz, ry, rz] = [26, 9, 90, 7, 2.5];

/**
 * Effect 09. The poster flies in with its outlines trailing, then tilts towards the pointer.
 * `children` is the poster itself and should fill its box. The parent sets the box size.
 */
export default function FlyingPoster({ children, className = "" }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const s = useRef({ start: 0, x: 0, y: 0 });

  /** Resting place of layer i (0 is the poster, the rest are outlines behind it), `e` of the way out of frame. */
  const place = (i: number, e: number, tiltX = 0, tiltY = 0) =>
    `translate3d(${-dx * i - 620 * e}px,${dy * i + 420 * e}px,${-dz * i - 1100 * e}px) ` +
    `rotateY(${-ry * i - 95 * e + tiltX}deg) rotateX(${40 * e + tiltY}deg) rotateZ(${-rz * i - 35 * e}deg)`;

  useFrame(root, (t) => {
    const m = s.current;
    m.start ||= t;
    const p = clamp01((t - m.start) / 0.95);
    const r = root.current!.getBoundingClientRect();
    const [u, v] = [(pointer.x - r.left) / r.width - 0.5, (pointer.y - r.top) / r.height - 0.5];
    const over = p === 1 && Math.abs(u) < 0.5 && Math.abs(v) < 0.5;
    m.x += ((over ? u * 20 : 0) - m.x) * 0.1;
    m.y += ((over ? -v * 14 : 0) - m.y) * 0.1;
    root.current!.querySelectorAll<HTMLElement>("[data-layer]").forEach((el) => {
      const i = Number(el.dataset.layer);
      const q = 1 - clamp01(p - i * 0.12 * (1 - p));
      el.style.transform = place(i, q ** 3, i ? 0 : m.x, i ? 0 : m.y);
    });
  });

  return (
    <div ref={root} className={`relative ${className}`} style={{ perspective: 1200 }}>
      <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
        {[3, 2, 1].map((i) => (
          <div key={i} aria-hidden data-layer={i} className="absolute inset-0 border border-muted-foreground" style={{ opacity: 0.9 - i * 0.22, transform: place(i, 0) }} />
        ))}
        <div data-layer="0" className="absolute inset-0 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.75)]" style={{ transform: place(0, 0) }}>
          {children}
        </div>
      </div>
    </div>
  );
}
