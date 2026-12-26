import { useEffect, useRef } from "react";
import SmartImage from "@/components/SmartImage";
import { useStill } from "@/lib/motion";
import { cn } from "@/lib/utils";

const RAMP = " .:-=+*#%@";
const COVER = "#05070D";
const LENGTH = 2.3; // seconds

/** A photo that first forms out of characters in its own colours, then clears into the real picture. Plays again when `src` changes. */
export default function AsciiPhoto({ src, alt, sizes, className, cell = 9 }: { src: string; alt: string; sizes: string; className?: string; cell?: number }) {
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useStill();

  useEffect(() => {
    const c = canvas.current!;
    const img = frame.current!.querySelector("img");
    const show = () => (c.style.display = "none");
    if (still || !img) return void show();

    let raf = 0;
    const play = () => {
      const [W, H] = [frame.current!.offsetWidth, frame.current!.offsetHeight];
      const [cols, rows] = [Math.ceil(W / cell), Math.ceil(H / (cell * 1.4))];
      const small = document.createElement("canvas");
      [small.width, small.height] = [cols, rows];
      const s = small.getContext("2d", { willReadFrequently: true })!;
      // the same crop as object-fit: cover
      const k = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const [sw, sh] = [W / k, H / k];
      s.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, cols, rows);
      const { data } = s.getImageData(0, 0, cols, rows);
      const cells = Array.from({ length: cols * rows }, (_, i) => {
        const [r, g, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
        const light = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
        const lift = (v: number) => Math.min(255, Math.round(v * 1.2 + 48));
        const wait = ((i % cols) / cols) * 0.55 + Math.random() * 0.35;
        return { x: (i % cols) * cell, y: Math.floor(i / cols) * cell * 1.4, char: RAMP[Math.min(9, Math.floor(light ** 0.65 * 9.5) + 1)], colour: `rgb(${lift(r)},${lift(g)},${lift(b)})`, wait, step: 0 };
      });
      const dpr = Math.min(2, devicePixelRatio || 1);
      [c.width, c.height] = [W * dpr, H * dpr];
      const g = c.getContext("2d")!;
      g.scale(dpr, dpr);
      g.font = `600 ${cell * 1.35}px "JetBrains Mono", monospace`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = COVER;
      g.fillRect(0, 0, W, H);
      c.style.background = "none";
      const start = performance.now();
      const tick = (now: number) => {
        const t = (now - start) / 1000;
        if (t > LENGTH) return void show();
        // only cells that change are drawn: each flickers through a few characters, settles, then clears
        for (const p of cells) {
          const step = t < p.wait ? 0 : t < p.wait + 0.25 ? 1 + Math.floor((t - p.wait) / 0.07) : t < 1.25 + p.wait ? 5 : 6;
          if (step === p.step) continue;
          p.step = step;
          g.clearRect(p.x, p.y, cell, cell * 1.4);
          if (step === 6) continue;
          g.fillStyle = COVER;
          g.fillRect(p.x, p.y, cell, cell * 1.4);
          g.fillStyle = p.colour;
          g.fillText(step < 5 ? RAMP[1 + Math.floor(Math.random() * 9)] : p.char, p.x + cell / 2, p.y + cell * 0.7);
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    c.style.display = "";
    c.style.background = COVER;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      // a photo from another server cannot be read: then it simply appears
      img.decode().then(play).catch(show);
    }, { threshold: 0.35 });
    io.observe(frame.current!);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [src, still, cell]);

  return (
    <div ref={frame} className={cn("relative overflow-hidden", className)}>
      <SmartImage key={src} src={src} alt={alt} sizes={sizes} eager className="absolute inset-0" />
      <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
    </div>
  );
}
