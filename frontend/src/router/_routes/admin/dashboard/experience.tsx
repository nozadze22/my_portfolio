"use client";

import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
const AdminExperiencePage = lazyRouteComponent(() => import("@/features/admin/pages/admin-experience-page"), "AdminExperiencePage");

export const Route = createFileRoute("/admin/dashboard/experience")({
  component: AdminExperiencePage,
});