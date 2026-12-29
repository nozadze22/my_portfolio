"use client";

import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
const AdminSiteProfilePage = lazyRouteComponent(() => import("@/features/admin/pages/admin-profile-page"), "AdminSiteProfilePage");

export const Route = createFileRoute("/admin/dashboard/profile")({
  component: AdminSiteProfilePage,
});