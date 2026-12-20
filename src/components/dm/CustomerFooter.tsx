import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Youtube } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Logo } from "./Shell";

export function CustomerFooter() {
  const { t } = useLang();
  return (
    <footer className="mt-10 border-t pb-16 pt-6">
      <Logo className="text-xl" />
      <div className="mt-5 grid grid-cols-2 gap-6 text-sm sm:grid-cols-3">
        <div className="space-y-3">
          <h2 className="font-bold">{t("नियम और नीतियाँ", "Policies")}</h2>
          <nav className="flex flex-col items-start gap-3 text-muted-foreground">
            <Link to="/terms" className="hover:text-primary">
              {t("नियम और शर्तें", "Terms of service")}
            </Link>
            <Link to="/privacy" className="hover:text-primary">
              {t("गोपनीयता नीति", "Privacy policy")}
            </Link>
            <Link to="/refunds" className="hover:text-primary">
              {t("रद्द करना और धनवापसी", "Cancellation & refunds")}
            </Link>
          </nav>
        </div>
        <div className="space-y-3">
          <h2 className="font-bold">{t("सहायता", "Support")}</h2>
          <nav className="flex flex-col items-start gap-3 text-muted-foreground">
            <Link to="/help" className="hover:text-primary">
              {t("ऑर्डर कैसे करें", "How to order")}
            </Link>
            <Link to="/contact" className="hover:text-primary">
              {t("शिकायत और संपर्क", "Complaints & contact")}
            </Link>
          </nav>
        </div>
        <div className="space-y-3">
          <h2 className="font-bold">{t("हमसे जुड़ें", "Join us")}</h2>
          <nav className="flex flex-col items-start gap-3 text-muted-foreground">
            <Link to="/join-partner" className="hover:text-primary">
              {t("दुकानदार बनकर जुड़ें", "Become a partner")}
            </Link>
            <Link to="/join-rider" className="hover:text-primary">
              {t("सवार बनकर जुड़ें", "Become a rider")}
            </Link>
          </nav>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between gap-3 border-t pt-4">
        <div className="min-w-0 space-y-1 text-xs text-muted-foreground">
          <p>© DropMitra</p>
          <p>{t("भारत में ❤️ से बनाया गया", "Made with ❤️ in India")}</p>
          <p>
            {t("निर्माता", "Crafted by")}{" "}
            <a
              href="https://widelab.site"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground underline-offset-4 hover:text-primary hover:underline"
            >
              WideLab.site
            </a>
          </p>
        </div>
        <div
          className="flex shrink-0 items-center gap-3 text-muted-foreground"
          role="group"
          aria-label={t("सामाजिक माध्यम", "Social media")}
        >
          <span role="img" aria-label="Instagram" title="Instagram">
            <Instagram className="size-5" />
          </span>
          <span role="img" aria-label="Facebook" title="Facebook">
            <Facebook className="size-5" />
          </span>
          <span role="img" aria-label="YouTube" title="YouTube">
            <Youtube className="size-5" />
          </span>
        </div>
      </div>
    </footer>
  );
}
