import type { ReactNode } from "react";

/** Says what is missing and always offers a next step. */
export default function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-lg bg-surface px-6 py-14 text-center">
      <h3 className="text-2xl font-semibold tracking-[-0.02em]">{title}</h3>
      <p className="mx-auto mt-2 max-w-[440px] text-muted-foreground">{children}</p>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
