import { Link } from "@tanstack/react-router";
import { ArrowLeft, Languages } from "lucide-react";
import { Logo, Shell } from "@/components/dm/Shell";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";

export type LegalSection = { h: string; p: string };

/** Shared layout for the Terms and Privacy pages: brand up top, bilingual sections below. */
export function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: LegalSection[];
}) {
  const { lang, setLang, t: tr } = useLang();
  return (
    <Shell
      actions={
        <Button
          variant="outline"
          className="h-8 w-10 gap-1 px-0 sm:h-9 sm:w-auto sm:px-3"
          onClick={() => setLang(lang === "hi" ? "en" : "hi")}
          aria-label={lang === "hi" ? "Switch to English" : "हिंदी में बदलें"}
        >
          <Languages className="size-4 text-primary" />{" "}
          <span className="text-xs font-bold sm:text-sm">{lang === "hi" ? "EN" : "हिं"}</span>
        </Button>
      }
    >
      <Link
        to="/customer"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft className="size-4" /> {tr("खाना और राशन", "Food & groceries")}
      </Link>
      <h1 className="font-display text-3xl font-extrabold">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {tr("अभिनवतम: 30 नवम्बर 2026", "Last updated: 30 November 2026")}
      </p>
      <p className="mt-4 text-sm leading-relaxed">{intro}</p>
      <ol className="mt-6 space-y-5">
        {sections.map((s, i) => (
          <li key={s.h}>
            <h2 className="font-display text-lg font-bold">
              {i + 1}. {s.h}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.p}</p>
          </li>
        ))}
      </ol>
    </Shell>
  );
}
