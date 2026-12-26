import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const HOLD_MS = 900;

/** Must be held for a moment before it fires, by pointer or by keyboard. For things that can't be undone. */
export default function HoldButton({ label, onConfirm, className }: { label: string; onConfirm: () => void; className?: string }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const start = () => {
    clearTimeout(timer.current);
    setHolding(true);
    timer.current = setTimeout(() => {
      setHolding(false);
      onConfirm();
    }, HOLD_MS);
  };
  const cancel = () => {
    clearTimeout(timer.current);
    setHolding(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      onPointerDown={(e) => e.button === 0 && start()}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        if (!e.repeat) start();
      }}
      onKeyUp={cancel}
      onBlur={cancel}
      className={cn(
        "relative h-12 select-none touch-none overflow-hidden whitespace-nowrap rounded-md border border-input px-6 font-semibold text-foreground",
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute inset-0 origin-left bg-surface-2"
        style={{
          transform: `scaleX(${holding ? 1 : 0})`,
          transition: `transform ${holding ? HOLD_MS : 200}ms ${holding ? "linear" : "ease-out"}`,
        }}
      />
      <span className="relative">{holding ? "Keep holding" : label}</span>
    </button>
  );
}
