"use client";

import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { RouteErrorFallback } from "@/components/layout/route-error-fallback";
const AdminProjectsPage = lazyRouteComponent(() => import("@/features/admin/pages/admin-projects-page"), "AdminProjectsPage");

export const Route = createFileRoute("/admin/dashboard/projects")({
  component: AdminProjectsPage,
  errorComponent: RouteErrorFallback,
});