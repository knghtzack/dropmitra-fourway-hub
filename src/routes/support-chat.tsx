import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { CustomerSupportChat } from "@/components/dm/SupportChat";
import { Shell } from "@/components/dm/Shell";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/support-chat")({
  head: () => ({
    meta: [
      { title: "DropMitra — Support Chat" },
      {
        name: "description",
        content: "Chat with DropMitra about orders, complaints, and partner or rider enquiries.",
      },
      { property: "og:title", content: "DropMitra — Support Chat" },
      {
        property: "og:description",
        content: "Order help, complaints and joining enquiries through chat.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatPage,
});
function ChatPage() {
  const { t } = useLang();
  return (
    <Shell>
      <Link to="/contact" className="mb-5 inline-flex items-center gap-2 text-sm text-primary">
        <ArrowLeft className="size-4" />
        {t("वापस", "Back")}
      </Link>
      <h1 className="text-3xl font-bold">{t("सहायता से बातचीत", "Support chat")}</h1>
      <CustomerSupportChat />
    </Shell>
  );
}
