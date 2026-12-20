import { createFileRoute } from "@tanstack/react-router";
import { SupportPage } from "@/components/dm/SupportPage";
export const Route = createFileRoute("/join-rider")({
  head: () => ({
    meta: [
      { title: "DropMitra — Become a Rider" },
      { name: "description", content: "Contact DropMitra about delivery work." },
      { property: "og:title", content: "DropMitra — Become a Rider" },
      { property: "og:description", content: "Contact DropMitra about delivery work." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SupportPage kind="rider" />,
});
