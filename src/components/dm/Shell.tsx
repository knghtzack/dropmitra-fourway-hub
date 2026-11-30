import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Bike, ShieldCheck, ShoppingBag, Store } from "lucide-react";
import { cn } from "@/lib/utils";

const roles = [
  { to: "/customer", label: "Customer", icon: ShoppingBag },
  { to: "/partner", label: "Partner", icon: Store },
  { to: "/rider", label: "Rider", icon: Bike },
  { to: "/admin", label: "Admin", icon: ShieldCheck },
] as const;

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("font-display text-2xl font-extrabold tracking-tight", className)}>
      Drop<span className="text-primary">Mitra</span>
    </Link>
  );
}

export function Shell({ children, wide, right }: { children: ReactNode; wide?: boolean; right?: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
        <div className={cn("mx-auto flex items-center gap-3 px-4 py-2", wide ? "max-w-7xl" : "max-w-3xl")}>
          <Logo />
          <nav className="ml-auto flex gap-1 overflow-x-auto">
            {roles.map((r) => (
              <Link key={r.to} to={r.to} className="flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted"
                activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary" }}>
                <r.icon className="size-4" /> <span className="hidden sm:inline">{r.label}</span>
              </Link>
            ))}
          </nav>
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
