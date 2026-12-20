import { createFileRoute } from "@tanstack/react-router";
import { SupportPage } from "@/components/dm/SupportPage";
export const Route = createFileRoute("/refunds")({
  head: () => ({
    meta: [
      { title: "DropMitra — Cancellation and Refunds" },
      {
        name: "description",
        content: "DropMitra cancellation windows, stock rejection and refund information.",
      },
      { property: "og:title", content: "DropMitra — Cancellation and Refunds" },
      {
        property: "og:description",
        content: "DropMitra cancellation windows, stock rejection and refund information.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <SupportPage kind="refunds" />,
});
