import { Link } from "@tanstack/react-router";
import { useLang } from "@/lib/i18n";
import { Logo } from "./Shell";

export function CustomerFooter() {
  const { t } = useLang();
  return <footer className="mt-10 border-t pb-40 pt-6">
    <Logo className="text-xl" />
    <div className="mt-5 grid grid-cols-2 gap-6 text-sm sm:grid-cols-3">
      <div className="space-y-3"><h2 className="font-bold">{t("नियम और नीतियाँ", "Policies")}</h2><nav className="flex flex-col items-start gap-3 text-muted-foreground">
        <Link to="/terms" className="hover:text-primary">{t("नियम और शर्तें", "Terms of service")}</Link>
        <Link to="/privacy" className="hover:text-primary">{t("गोपनीयता नीति", "Privacy policy")}</Link>
        <Link to="/refunds" className="hover:text-primary">{t("रद्द करना और धनवापसी", "Cancellation & refunds")}</Link>
      </nav></div>
      <div className="space-y-3"><h2 className="font-bold">{t("सहायता", "Support")}</h2><nav className="flex flex-col items-start gap-3 text-muted-foreground">
        <Link to="/help" className="hover:text-primary">{t("ऑर्डर कैसे करें", "How to order")}</Link>
        <Link to="/contact" className="hover:text-primary">{t("शिकायत और संपर्क", "Complaints & contact")}</Link>
      </nav></div>
      <div className="space-y-3"><h2 className="font-bold">{t("हमसे जुड़ें", "Join us")}</h2><nav className="flex flex-col items-start gap-3 text-muted-foreground">
        <Link to="/join-partner" className="hover:text-primary">{t("दुकानदार बनकर जुड़ें", "Become a partner")}</Link>
        <Link to="/join-rider" className="hover:text-primary">{t("सवार बनकर जुड़ें", "Become a rider")}</Link>
      </nav></div>
    </div>
    <p className="mt-6 border-t pt-4 text-xs text-muted-foreground">© DropMitra</p>
  </footer>;
}