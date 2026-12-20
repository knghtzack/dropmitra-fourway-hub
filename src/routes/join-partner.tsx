import { createFileRoute } from "@tanstack/react-router";
import { SupportPage } from "@/components/dm/SupportPage";
export const Route = createFileRoute("/join-partner")({
  head: () => ({
    meta: [
      { title: "DropMitra — Become a Partner" },
      { name: "description", content: "Contact DropMitra about listing your store." },
      { property: "og:title", content: "DropMitra — Become a Partner" },
      { property: "og:description", content: "Contact DropMitra about listing your store." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SupportPage kind="partner" />,
});
