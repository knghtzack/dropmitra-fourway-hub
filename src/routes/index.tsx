import { createFileRoute, Link } from "@tanstack/react-router";
import { Bike, ShieldCheck, ShoppingBag, Store } from "lucide-react";
import { Logo } from "@/components/dm/Shell";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DropMitra — Khana ho ya Rashan, DropMitra hai na!" },
      { name: "description", content: "Garma-garam khana aur ghar ka rashan ek hi app mein, 25–45 minute mein delivery." },
      { property: "og:title", content: "DropMitra — Khana ho ya Rashan" },
      { property: "og:description", content: "Chhote shehron ka apna delivery app: khana, kirana, ek hi rider." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const cards = [
  { to: "/customer", title: "Customer App", desc: "Khana aur rashan mangwaiye, mohalla chuniye, parchi bhejiye.", icon: ShoppingBag },
  { to: "/partner", title: "Partner App", desc: "Naye order accept kijiye, stock badliye, aaj ka galla dekhiye.", icon: Store },
  { to: "/rider", title: "Rider App", desc: "Duty ON kijiye, 2-stop pickup, cash aur aaj ki kamai.", icon: Bike },
  { to: "/admin", title: "Super Admin", desc: "Live dispatch board, parchi builder, catalog, raat ka hisaab.", icon: ShieldCheck },
] as const;

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <section className="bg-hero px-4 pb-16 pt-10 text-primary-foreground">
        <div className="mx-auto max-w-4xl">
          <Logo className="text-primary-foreground [&>span]:text-secondary" />
          <h1 className="mt-10 font-display text-5xl font-extrabold leading-tight sm:text-6xl">Khana ho ya Rashan,<br />DropMitra hai na!</h1>
          <p className="mt-4 max-w-xl text-lg opacity-90">Garma-garam khana aur daily kirana — ek hi cart, ek hi rider, 25 se 45 minute mein aapke ghar.</p>
        </div>
      </section>
      <section className="mx-auto -mt-10 grid max-w-4xl gap-4 px-4 pb-16 sm:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.to} to={c.to} className="group rounded-2xl border bg-card p-5 shadow-pop transition hover:-translate-y-0.5">
            <c.icon className="size-8 text-primary" />
            <h2 className="mt-3 font-display text-2xl font-bold">{c.title}</h2>
            <p className="mt-1 text-muted-foreground">{c.desc}</p>
            <span className="mt-3 inline-block font-semibold text-primary group-hover:underline">Kholiye →</span>
          </Link>
        ))}
        <p className="text-sm text-muted-foreground sm:col-span-2">Demo mode: chaaron screens ek hi data share karti hain — alag tabs mein kholkar poora order flow live dekhiye.</p>
      </section>
    </div>
  );
}
