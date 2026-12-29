"use client";

import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { RouteErrorFallback } from "@/components/layout/route-error-fallback";
const AdminContactMessagesPage = lazyRouteComponent(() => import("@/features/admin/pages/admin-contact-messages-page"), "AdminContactMessagesPage");

export const Route = createFileRoute("/admin/dashboard/messages")({
  component: AdminContactMessagesPage,
  errorComponent: RouteErrorFallback,
});