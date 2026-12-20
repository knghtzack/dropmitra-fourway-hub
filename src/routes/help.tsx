import { createFileRoute } from "@tanstack/react-router";
import { SupportPage } from "@/components/dm/SupportPage";
export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "DropMitra — How to Order" },
      {
        name: "description",
        content: "Help with choosing items, checkout, payments and order tracking.",
      },
      { property: "og:title", content: "DropMitra — How to Order" },
      {
        property: "og:description",
        content: "Help with choosing items, checkout, payments and order tracking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SupportPage kind="help" />,
});
