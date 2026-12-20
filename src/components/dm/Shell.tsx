import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Logo({ className, app }: { className?: string; app?: string }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center gap-2 font-display text-2xl font-extrabold tracking-tight",
        className,
      )}
    >
      <span>
        Drop<span className="text-primary">Mitra</span>
      </span>
      {app && (
        <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 align-middle text-sm font-bold text-secondary-foreground">
          {app}
        </span>
      )}
    </span>
  );
}

export function Shell({
  children,
  wide,
  right,
  app,
  center,
  actions,
}: {
  children: ReactNode;
  wide?: boolean;
  right?: ReactNode;
  app?: string;
  center?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
        <div
          className={cn(
            "mx-auto flex items-center gap-3 px-4 py-2",
            wide ? "max-w-7xl" : "max-w-3xl",
          )}
        >
          <Logo {...(app ? { app } : {})} />
          {center && <div className="min-w-0 flex-1">{center}</div>}
          {actions && (
            <div className={cn("flex shrink-0 items-center gap-2", !center && "ml-auto")}>
              {actions}
            </div>
          )}
        </div>
        {right}
      </header>
      <main className={cn("mx-auto px-4 py-5", wide ? "max-w-7xl" : "max-w-3xl")}>{children}</main>
    </div>
  );
}

export const Stat = ({ k, v }: { k: string; v: string }) => (
  <div className="rounded-xl border bg-card p-4">
    <div className="text-sm text-muted-foreground">{k}</div>
    <div className="font-display text-2xl font-bold">{v}</div>
  </div>
);
