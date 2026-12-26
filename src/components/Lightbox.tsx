import * as Dialog from "@radix-ui/react-dialog";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { assetUrl } from "@/lib/assetUrl";

export interface Photo { src: string; alt: string }

interface LightboxProps {
  photos: Photo[];
  /** Index of the open photo, or null when closed. */
  index: number | null;
  onChange: (index: number | null) => void;
}

/** Full-size photo. Swipe, arrow keys or buttons to move; the first and last photo stretch and spring back. */
export default function Lightbox({ photos, index, onChange }: LightboxProps) {
  const open = index !== null;
  const i = index ?? 0;
  const [first, last] = [i === 0, i === photos.length - 1];
  const step = (by: number) => photos[i + by] && onChange(i + by);

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onChange(null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/95 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") step(-1);
            if (e.key === "ArrowRight") step(1);
          }}
          className="fixed inset-0 z-50 flex flex-col overflow-hidden outline-none"
        >
          <div className="flex items-center justify-between gap-4 p-3 pl-6">
            <Dialog.Title className="text-lg font-semibold leading-snug">{photos[i].alt}</Dialog.Title>
            <Dialog.Close className="icon-btn border-transparent" aria-label="Close photo"><X aria-hidden size={24} /></Dialog.Close>
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center px-4">
            <motion.img
              key={photos[i].src}
              src={assetUrl(photos[i].src)}
              alt={photos[i].alt}
              draggable={false}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={{ left: last ? 0.12 : 0.7, right: first ? 0.12 : 0.7 }}
              onDragEnd={(_, { offset, velocity }) => {
                const push = offset.x + velocity.x * 0.2;
                if (Math.abs(push) > 90) step(push > 0 ? -1 : 1);
              }}
              className="max-h-full max-w-full cursor-grab touch-pan-y rounded-lg object-contain active:cursor-grabbing"
            />
          </div>
          <div className="flex items-center justify-center gap-6 p-5">
            <button type="button" className="icon-btn" aria-label="Previous photo" disabled={first} onClick={() => step(-1)}>
              <ChevronLeft aria-hidden size={22} />
            </button>
            <span aria-live="polite" className="tabular-nums text-muted-foreground">{i + 1} of {photos.length}</span>
            <button type="button" className="icon-btn" aria-label="Next photo" disabled={last} onClick={() => step(1)}>
              <ChevronRight aria-hidden size={22} />
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
