import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Small notes kept in the browser. Reading or writing throws when a visitor blocks site storage, and that must not stop the page. */
export const storage = {
  get(area: "localStorage" | "sessionStorage", key: string) {
    try {
      return window[area].getItem(key);
    } catch {
      return null;
    }
  },
  set(area: "localStorage" | "sessionStorage", key: string, value: string) {
    try {
      window[area].setItem(key, value);
    } catch {
      // not remembered, nothing else to do
    }
  },
};

/** A copy of `list` with the item at `from` moved to `to`. */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
