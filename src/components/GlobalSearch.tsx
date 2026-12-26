import { lazy, Suspense, useEffect, useState } from "react";
import { Search } from "lucide-react";

const load = () => import("@/components/SearchDialog");
const SearchDialog = lazy(load);

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setUsed(true);
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setUsed(true);
          setOpen(true);
        }}
        onPointerEnter={load}
        onFocus={load}
        aria-label="Search the site"
        title="Search (Ctrl+K)"
        className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-surface hover:text-foreground"
      >
        <Search aria-hidden size={20} />
      </button>

      {used && (
        <Suspense fallback={null}>
          <SearchDialog open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </>
  );
}
