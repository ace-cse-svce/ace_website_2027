import { useState, type CSSProperties, type ReactNode } from "react";
import { ImageOff } from "lucide-react";
import { assetUrl, photoSet } from "@/lib/assetUrl";
import { cn } from "@/lib/utils";

interface SmartImageProps {
  src?: string | null;
  alt: string;
  /**
   * How wide the picture is drawn, as an <img sizes> value. Count the part a wide photo has cropped off.
   * On phones say 72vw even for full width: the 960 px copy is sharp there, and more would fetch the original on 3x screens.
   */
  sizes: string;
  /** Sizes the frame. Always give it a fixed aspect ratio or height, so nothing shifts when the photo arrives. */
  className?: string;
  imgClassName?: string;
  imgStyle?: CSSProperties;
  /** Loads with the page, but behind the `first` picture. */
  eager?: boolean;
  /** The picture a page opens with: fetched before anything else. */
  first?: boolean;
  /** Shown when there is no photo, or it fails to load. */
  fallback?: ReactNode;
}

/** A photo with a skeleton while it loads and a quiet fallback when it is missing. */
export default function SmartImage({ src, alt, sizes, className, imgClassName, imgStyle, eager, first, fallback }: SmartImageProps) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [original, setOriginal] = useState(false); // a small copy failed, so use the full photo
  const missing = !src || state === "failed";

  return (
    <div className={cn("relative overflow-hidden bg-surface", !missing && state === "loading" && "skeleton", className)}>
      {missing ? (
        <div {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })} className="absolute inset-0 flex items-center justify-center text-muted-foreground">
          {fallback ?? <ImageOff aria-hidden size={28} strokeWidth={1.5} />}
        </div>
      ) : (
        <img
          {...((first || eager) && { fetchpriority: first ? "high" : "low" })}
          loading={eager || first ? "eager" : "lazy"}
          sizes={original ? undefined : sizes}
          srcSet={original ? undefined : photoSet(src)}
          src={assetUrl(src)}
          alt={alt}
          decoding="async"
          draggable={false}
          onLoad={() => setState("ready")}
          onError={() => (original ? setState("failed") : setOriginal(true))}
          style={imgStyle}
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-300",
            state === "ready" ? "opacity-100" : "opacity-0",
            imgClassName,
          )}
        />
      )}
    </div>
  );
}
