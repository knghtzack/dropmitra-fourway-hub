import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Logo({ className, app }: { className?: string; app?: string }) {
  return (
    <span className={cn("font-display text-2xl font-extrabold tracking-tight", className)}>
      Drop<span className="text-primary">Mitra</span>
      {app && <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 align-middle text-sm font-bold text-secondary-foreground">{app}</span>}
    </span>
  );
}

export function Shell({ children, wide, right, app }: { children: ReactNode; wide?: boolean; right?: ReactNode; app?: string }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
        <div className={cn("mx-auto flex items-center gap-3 px-4 py-2", wide ? "max-w-7xl" : "max-w-3xl")}>
          <Logo {...(app ? { app } : {})} />
        </div>
        {right}
      </header>
      <main className={cn("mx-auto px-4 py-5", wide ? "max-w-7xl" : "max-w-3xl")}>{children}</main>
    </div>
  );
}

export const Stat = ({ k, v }: { k: string; v: string }) => (
  <div className="rounded-xl border bg-card p-4"><div className="text-sm text-muted-foreground">{k}</div><div className="font-display text-2xl font-bold">{v}</div></div>
);
