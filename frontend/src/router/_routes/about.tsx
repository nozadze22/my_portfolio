import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  component: lazyRouteComponent(() => import("@/features/portfolio/pages/about-page"), "AboutPage"),
});
