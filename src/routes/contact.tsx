import { createFileRoute } from "@tanstack/react-router";
import { SupportPage } from "@/components/dm/SupportPage";
export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "DropMitra — Complaints and Contact" },
      {
        name: "description",
        content: "Chat with DropMitra about orders, payments and complaints.",
      },
      { property: "og:title", content: "DropMitra — Complaints and Contact" },
      {
        property: "og:description",
        content: "Chat with DropMitra about orders, payments and complaints.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SupportPage kind="contact" />,
});
