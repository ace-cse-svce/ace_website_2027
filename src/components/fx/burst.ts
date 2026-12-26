import { isStill } from "@/lib/motion";

const TEAMS = ["web", "design", "content", "marketing", "photo"];

/** One burst of small squares in the five team colours, from the middle of `el`. Cleans up after itself. */
export function burst(el: HTMLElement) {
  if (isStill()) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 40; i++) {
    const bit = document.createElement("span");
    bit.style.cssText = `position:fixed;z-index:300;pointer-events:none;width:9px;height:9px;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:hsl(var(--team-${TEAMS[i % 5]}))`;
    document.body.append(bit);
    const angle = Math.random() * Math.PI * 2;
    const far = 90 + Math.random() * 190;
    const [x, y] = [Math.cos(angle) * far, Math.sin(angle) * far - 80];
    bit.animate(
      [
        { transform: "translate(-50%,-50%)" },
        { transform: `translate(${x}px,${y}px) rotate(${Math.random() * 360}deg)`, offset: 0.45, easing: "ease-in" },
        { transform: `translate(${x * 1.15}px,${y + 200}px) rotate(${Math.random() * 720}deg)`, opacity: 0 },
      ],
      { duration: 1100 + Math.random() * 500, easing: "cubic-bezier(.16,1,.3,1)" },
    ).onfinish = () => bit.remove();
  }
}
