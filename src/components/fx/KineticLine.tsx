import { useRef } from "react";
import { pointer, useFrame } from "@/lib/motion";

/** Effect 08, second use. A wave of light runs through the letters; near the pointer it follows you instead. */
export default function KineticLine({ lines }: { lines: [string, string] }) {
  const root = useRef<HTMLHeadingElement>(null);

  useFrame(root, (t) => {
    const r = root.current!.getBoundingClientRect();
    const near = pointer.y > r.top && pointer.y < r.bottom;
    root.current!.querySelectorAll<HTMLElement>("[data-row]").forEach((row, n) => {
      const letters = row.children as HTMLCollectionOf<HTMLElement>;
      for (let i = 0; i < letters.length; i++) {
        let v = 0.5 + 0.5 * Math.sin(t * 1.7 - i * 0.42 + n * 2.4);
        if (near) {
          const x = r.left + r.width * (0.06 + (0.88 * i) / (letters.length - 1));
          v = Math.max(v * 0.35, 1 - Math.min(1, Math.abs(pointer.x - x) / (r.width * 0.2)));
        }
        letters[i].style.opacity = (0.5 + 0.5 * v).toFixed(3);
      }
    });
  });

  return (
    <h2
      ref={root}
      aria-label={lines.join(" ")}
      style={{ fontSize: "min(8.6vw, 128px)", lineHeight: 1.16, letterSpacing: "-0.045em", fontWeight: 540, fontStretch: "104%", whiteSpace: "nowrap" }}
    >
      {lines.map((line) => (
        <span key={line} aria-hidden data-row className="block">
          {[...line].map((c, i) => (
            <span key={i} className="whitespace-pre">{c}</span>
          ))}
        </span>
      ))}
    </h2>
  );
}
