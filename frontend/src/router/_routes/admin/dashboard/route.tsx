import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { ensureAdminAuth } from "@/features/admin/lib/ensure-auth";

const AdminShell = lazyRouteComponent(() => import("@/features/admin/layout/admin-shell"), "AdminShell");

export const Route = createFileRoute("/admin/dashboard")({
  beforeLoad: ensureAdminAuth,
  component: AdminShell,
});