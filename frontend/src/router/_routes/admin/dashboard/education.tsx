"use client";

import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { RouteErrorFallback } from "@/components/layout/route-error-fallback";
const AdminEducationPage = lazyRouteComponent(() => import("@/features/admin/pages/admin-education-page"), "AdminEducationPage");

export const Route = createFileRoute("/admin/dashboard/education")({
  component: AdminEducationPage,
  errorComponent: RouteErrorFallback,
});