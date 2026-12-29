"use client";

import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
const AdminSkillsPage = lazyRouteComponent(() => import("@/features/admin/pages/admin-skills-page"), "AdminSkillsPage");

export const Route = createFileRoute("/admin/dashboard/skills")({
  component: AdminSkillsPage,
});