import { createFileRoute, redirect } from "@tanstack/react-router";

// The main link opens the Customer app; Partner, Rider and Admin each have their own link.
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/customer" });
  },
});
