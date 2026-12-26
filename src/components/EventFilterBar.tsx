import { Search, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { academicYears, getAllEventTypes, getAllMonths } from "@/data/completedEvents";

export interface Filters {
  query: string;
  type: string | null;
  month: string | null;
  academicYear: string | null;
}

// eslint-disable-next-line react-refresh/only-export-components
export const NO_FILTERS: Filters = { query: "", type: null, month: null, academicYear: null };

const SELECTS: { key: "academicYear" | "type" | "month"; label: string; all: string; options: string[] }[] = [
  { key: "academicYear", label: "Academic year", all: "All years", options: [...academicYears].reverse() },
  { key: "type", label: "Category", all: "All categories", options: getAllEventTypes() },
  { key: "month", label: "Month", all: "All months", options: getAllMonths() },
];

const PARAMS = { academicYear: "in", type: "category", month: "month" } as const;

// eslint-disable-next-line react-refresh/only-export-components
export function readFilters(params: URLSearchParams): Filters {
  const filters = { ...NO_FILTERS, query: params.get("q") ?? "" };
  SELECTS.forEach(({ key, options }) => {
    const v = params.get(PARAMS[key]);
    if (v && options.includes(v)) filters[key] = v;
  });
  return filters;
}

// eslint-disable-next-line react-refresh/only-export-components
export function writeFilters(params: URLSearchParams, filters: Filters) {
  const next = new URLSearchParams(params);
  const set = (name: string, v: string | null) => (v ? next.set(name, v) : next.delete(name));
  set("q", filters.query);
  SELECTS.forEach(({ key }) => set(PARAMS[key], filters[key]));
  return next;
}

export default function EventFilterBar({ filters, onChange, active }: { filters: Filters; onChange: (f: Filters) => void; active: boolean }) {
  const clear = () => {
    onChange(NO_FILTERS);
    toast("Filters cleared", { action: { label: "Undo", onClick: () => onChange(filters) } });
  };

  return (
    <div role="search" className="mb-12 grid grid-cols-2 gap-1.5 rounded-lg bg-surface p-1.5 lg:grid-cols-[1fr_150px_180px_145px_auto]">
      <div className="relative col-span-2 lg:col-span-1">
        <Search aria-hidden size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Search events by name"
          placeholder="Search events by name"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          className="border-transparent bg-transparent pl-11 hover:bg-surface-2"
        />
      </div>
      {SELECTS.map(({ key, label, all, options }) => (
        <Select key={key} value={filters[key] ?? "all"} onValueChange={(v) => onChange({ ...filters, [key]: v === "all" ? null : v })}>
          <SelectTrigger aria-label={label} className="border-transparent bg-transparent hover:bg-surface-2">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{all}</SelectItem>
            {options.map((o) => (
              <SelectItem key={o} value={o}>{o}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ))}
      <Button variant="ghost" onClick={clear} disabled={!active} className="px-4">
        <X aria-hidden /> Clear
      </Button>
    </div>
  );
}
