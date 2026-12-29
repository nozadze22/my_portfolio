import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

const ContactPage = lazyRouteComponent(() => import("@/features/portfolio/pages/contact-page"), "ContactPage");

export const Route = createFileRoute("/contact")({
  component: ContactPage,
});