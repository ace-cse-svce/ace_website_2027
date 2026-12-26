import { AnimatePresence, motion } from "framer-motion";
import { Copy, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import SmartImage from "@/components/SmartImage";
import type { CompletedEvent } from "@/data/completedEvents";
import { EASE } from "@/lib/motion";

interface SelectionBarProps { events: CompletedEvent[]; onCopy: () => void; onClear: () => void }

/** Floating toolbar for the events picked in the gallery. Loaded with the first pick. */
export default function SelectionBar({ events, onCopy, onClear }: SelectionBarProps) {
  return (
    <AnimatePresence>
      {events.length > 0 && (
        <motion.div
          role="toolbar"
          aria-label="Selected events"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="fixed inset-x-3 bottom-4 z-30 mx-auto flex max-w-[600px] items-center gap-3 rounded-lg bg-surface-2 p-2.5 shadow-[0_20px_50px_-10px_rgba(20,35,80,0.9)] sm:gap-4"
        >
          {/* the last three picked, stacked like prints */}
          <span aria-hidden className="relative hidden h-12 w-[76px] shrink-0 min-[430px]:block">
            <AnimatePresence>
              {events.slice(-3).map((e, i) => (
                <motion.span
                  key={e.slug}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1, x: i * 12, rotate: (i - 1) * 5 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="absolute left-0 top-0 h-12 w-12 overflow-hidden rounded-md border-2 border-foreground"
                >
                  <SmartImage src={e.image} alt="" sizes="96px" className="h-full" fallback={<span />} />
                </motion.span>
              ))}
            </AnimatePresence>
          </span>
          <span aria-live="polite" className="flex-1 whitespace-nowrap font-semibold tabular-nums">{events.length} selected</span>
          <Button size="sm" onClick={onCopy}><Copy aria-hidden /> Copy links</Button>
          <Button size="sm" variant="ghost" onClick={onClear} className="px-3 hover:bg-surface"><X aria-hidden /> Clear</Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
