import { useEffect, useRef } from "react";
import { useStill } from "@/lib/motion";

/** Advance width of each digit in em, so the numbers sit as tight as normal text. */
const WIDTH = [0.571, 0.341, 0.515, 0.536, 0.585, 0.548, 0.572, 0.521, 0.554, 0.572];

/** Effect 10. Digits roll into place once, the first time they are seen. The number is real text for screen readers. */
export default function Odometer({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);
  const still = useStill();
  const digits = [...String(value)];

  useEffect(() => {
    if (still) return;
    const reels = root.current!.querySelectorAll<HTMLElement>("[data-reel]");
    const rolls = [...reels].map((r, i) => {
      const roll = r.animate([{ transform: "translateY(0)" }, { transform: r.style.transform }], {
        duration: 1500 + i * 130,
        easing: "cubic-bezier(.16,1,.3,1)",
        fill: "backwards",
      });
      roll.pause();
      return roll;
    });
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        rolls.forEach((r) => r.play());
        io.disconnect();
      },
      { threshold: 0.6 },
    );
    io.observe(root.current!);
    return () => {
      io.disconnect();
      rolls.forEach((r) => r.cancel());
    };
  }, [value, still]);

  return (
    <span ref={root} className={`flex leading-none ${className ?? ""}`}>
      <span className="sr-only">{value}{suffix}</span>
      {digits.map((d, i) => (
        <span key={i} aria-hidden className="block h-[1em] [overflow-y:clip]" style={{ width: `${WIDTH[+d]}em` }}>
          <span data-reel className="block" style={{ transform: `translateY(-${+d * 10}%)` }}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <span key={n} className="flex h-[1em] justify-center">{n}</span>
            ))}
          </span>
        </span>
      ))}
      {suffix && <span aria-hidden>{suffix}</span>}
    </span>
  );
}
