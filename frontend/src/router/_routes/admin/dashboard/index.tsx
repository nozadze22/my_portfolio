"use client";

import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
const DashboardOverviewPage = lazyRouteComponent(() => import("@/features/admin/pages/dashboard-overview-page"), "DashboardOverviewPage");

export const Route = createFileRoute("/admin/dashboard/")({
  component: DashboardOverviewPage,
});