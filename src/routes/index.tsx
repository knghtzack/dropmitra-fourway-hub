import { createFileRoute, redirect } from "@tanstack/react-router";

// The main link opens the Customer app; Partner, Rider and Admin each have their own link.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DropMitra — Food and Grocery Delivery" },
      { name: "description", content: "Order local food and groceries with DropMitra." },
      { property: "og:title", content: "DropMitra — Food and Grocery Delivery" },
      { property: "og:description", content: "Order local food and groceries with DropMitra." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/customer" });
  },
});
