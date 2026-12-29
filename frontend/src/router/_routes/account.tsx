import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
import { ensureUserAuth } from "@/features/admin/lib/ensure-auth";

export const Route = createFileRoute("/account")({
  beforeLoad: ensureUserAuth,
  component: lazyRouteComponent(() => import("@/features/auth/pages/account-page"), "AccountPage"),
  validateSearch: (s: Record<string, unknown>) => ({
    forbidden: typeof s.forbidden === "string" ? s.forbidden : undefined,
  }),
});
