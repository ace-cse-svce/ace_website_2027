import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import EventArchive from "@/components/EventArchive";
import FilmStrip from "@/components/fx/FilmStrip";
import Seo from "@/components/Seo";
import { getEventBySlug, getEventRoute } from "@/data/completedEvents";
import { assetUrl, photoSet } from "@/lib/assetUrl";

// both need the animation library, so they arrive after the photos
const loadLightbox = () => import("@/components/Lightbox");
const loadBar = () => import("@/components/SelectionBar");
const Lightbox = lazy(loadLightbox);
const SelectionBar = lazy(loadBar);

// scripts/upload-to-r2.mjs reads these paths from this file
const galleryImages = [
  { src: "/gallery1.jpeg", alt: "ACE team, 2026-2027" },
  { src: "/gallery3.webp", alt: "ACE team, 2025-2026" },
  { src: "/hero3.webp", alt: "Interrupt'25" },
  { src: "/gallery5.webp", alt: "Hackerrupt'24 prize giving" },
];

/** Shared by the strip and the glow behind it, so each photo is downloaded once. */
const SIZES = "(max-width: 760px) 72vw, min(1232px, 76vw)";

export default function GalleryPage() {
  const [front, setFront] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [used, setUsed] = useState(false); // stays true, so the toolbar can also animate out
  const events = picked.map((slug) => getEventBySlug(slug)!);

  useEffect(() => {
    const later = setTimeout(() => (loadLightbox(), loadBar()), 3000);
    return () => clearTimeout(later);
  }, []);

  const toggle = useCallback((slug: string) => {
    setUsed(true);
    setPicked((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : [...p, slug]));
  }, []);

  const copy = async () => {
    const text = events.map((e) => `${e.name}: ${e.driveLink ?? location.origin + getEventRoute(e)}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${events.length} ${events.length === 1 ? "link" : "links"} copied`);
    } catch {
      toast.error("Your browser blocked copying. Open each event and copy its address instead.");
    }
  };
  const clear = () => {
    setPicked([]);
    toast("Selection cleared", { action: { label: "Undo", onClick: () => setPicked(picked) } });
  };

  return (
    <>
      <Seo title="Gallery" description="Photos of ACE's teams, hackathons and symposiums at Sri Venkateswara College of Engineering." />

      <div className="relative isolate overflow-clip">
      {/* the room takes its light from the photo in front: blurred small, then scaled up, which is far cheaper than a full-size blur */}
      <div aria-hidden className="absolute inset-0 -z-10 [mask-image:linear-gradient(transparent,#000_30%,#000_60%,transparent)]">
        {galleryImages.map((p, i) => (
          <img key={p.src} {...{ fetchpriority: i ? "low" : "high" }} sizes={SIZES} srcSet={photoSet(p.src)} src={assetUrl(p.src)} alt="" className={`absolute inset-0 m-auto h-[10%] w-[10%] scale-[11] object-cover blur-[8px] saturate-150 transition-opacity duration-700 ${i === front ? "opacity-40" : "opacity-0"}`} />
        ))}
      </div>
      <div className="shell pb-6 pt-16 md:pt-20">
        <h1 className="display">Gallery</h1>
        <p className="lede mt-4">The people and the days we'd like to remember.</p>
      </div>

      <FilmStrip label="Club photos" photos={galleryImages} sizes={SIZES} onFront={setFront} onOpen={setOpen} />
      </div>
      {open !== null && (
        <Suspense fallback={null}>
          <Lightbox photos={galleryImages} index={open} onChange={setOpen} />
        </Suspense>
      )}

      <section className="shell py-24 md:py-32">
        <h2 className="display">Browse by event</h2>
        <p className="lede mb-10 mt-4 max-w-[680px]">
          Every event on record, year by year. Select a few to copy their links in one go.
        </p>
        <EventArchive picked={picked} onToggle={toggle} />
      </section>

      {used && (
        <Suspense fallback={null}>
          <SelectionBar events={events} onCopy={copy} onClear={clear} />
        </Suspense>
      )}
    </>
  );
}
