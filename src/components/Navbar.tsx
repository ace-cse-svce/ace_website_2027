import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import GlobalSearch from "@/components/GlobalSearch";
import { Button } from "@/components/ui/button";
import { navLinks } from "@/data/navLinks";

/** Which nav item is current: by route, and on Home by the section under the middle of the screen. */
function useCurrentLink() {
  const { pathname } = useLocation();
  const [section, setSection] = useState("#home");

  useEffect(() => {
    if (pathname !== "/") return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => setSection((now) => (e.isIntersecting ? `#${e.target.id}` : now === `#${e.target.id}` ? "" : now))),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    // Home is loaded on demand, so its sections can arrive a moment after the route changes
    const watch = () => navLinks.forEach((l) => l.target && document.querySelector(l.target) && io.observe(document.querySelector(l.target)!));
    watch();
    const mo = new MutationObserver(() => document.querySelector("#home") && (watch(), mo.disconnect()));
    if (!document.querySelector("#home")) mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return pathname === "/"
    ? navLinks.find((l) => l.target === section)?.name
    : navLinks.find((l) => l.type === "link" && pathname.startsWith(l.href))?.name;
}

/** Hairline that fills with the team colours as you read down the page. */
function ReadingLine() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let end = 0;
    const draw = () => (bar.current!.style.transform = `scaleX(${end > 0 ? Math.max(0, Math.min(1, scrollY / end)).toFixed(4) : 0})`);
    const measure = () => {
      end = document.documentElement.scrollHeight - innerHeight;
      draw();
    };
    const ro = new ResizeObserver(measure); // pages grow as photos and lazy parts arrive
    ro.observe(document.body);
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", measure);
    };
  }, []);
  return (
    <div aria-hidden className="h-px bg-line">
      <div ref={bar} style={{ transform: "scaleX(0)" }} className="h-px origin-left bg-[linear-gradient(90deg,hsl(var(--team-web)),hsl(var(--team-design)),hsl(var(--team-photo)),hsl(var(--team-content)))]" />
    </div>
  );
}

const linkTo = (l: (typeof navLinks)[number]) => (l.target && l.target !== "#home" ? `/${l.target}` : l.href);

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { key, pathname } = useLocation();
  const current = useCurrentLink();

  useEffect(() => setOpen(false), [key]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="shell flex h-16 items-center justify-between gap-6">
        <Link to="/" aria-label="ACE, home" className="flex min-h-11 items-center gap-3 text-xl font-bold tracking-[-0.02em]">
          <img src="/ace_mark.webp" alt="" width={44} height={44} className="h-11 w-11 invert" />
          ACE
        </Link>

        <div className="flex items-center gap-1 lg:gap-7">
          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
            {navLinks.map((l) => (
              <Link
                key={l.name}
                to={linkTo(l)}
                aria-current={current === l.name ? "true" : undefined}
                className="group relative flex min-h-11 items-center text-sm font-[550] text-muted-foreground transition-colors duration-150 hover:text-foreground aria-[current]:text-foreground"
              >
                {l.name}
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-1.5 h-px origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100 group-aria-[current]:scale-x-100"
                />
              </Link>
            ))}
            <Button asChild size="sm" variant="outline" className="aria-[current]:bg-foreground aria-[current]:text-background">
              <Link to="/join" aria-current={pathname === "/join" ? "page" : undefined}>Join ACE</Link>
            </Button>
          </nav>
          <GlobalSearch />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="-mr-2.5 flex h-11 w-11 items-center justify-center lg:hidden"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <ReadingLine />

      {/* always in the page, so it can fade both ways; `invisible` keeps it out of reach while closed */}
      <nav
        id="mobile-menu"
        aria-label="Main"
        className={`absolute inset-x-0 top-full h-[calc(100svh-var(--nav))] overflow-y-auto bg-background px-6 pb-10 pt-4 ease-[var(--ease)] [transition-property:opacity,transform,visibility] lg:hidden ${
          open ? "duration-300" : "invisible -translate-y-2 opacity-0 duration-150"
        }`}
      >
        {navLinks.map((l) => (
          <Link
            key={l.name}
            to={linkTo(l)}
            onClick={() => setOpen(false)}
            aria-current={current === l.name ? "true" : undefined}
            className="flex min-h-14 items-center justify-between border-b border-line text-2xl font-[560] tracking-[-0.03em] text-muted-foreground aria-[current]:text-foreground"
          >
            {l.name}
          </Link>
        ))}
        <Button asChild size="lg" className="mt-6 w-full">
          <Link to="/join" onClick={() => setOpen(false)} aria-current={pathname === "/join" ? "page" : undefined}>Join ACE</Link>
        </Button>
      </nav>
    </header>
  );
}
