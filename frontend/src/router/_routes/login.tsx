import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";
const LoginPage = lazyRouteComponent(() => import("@/features/auth/pages/login-page"), "LoginPage");

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>) => ({
    next: typeof search.next === "string" ? search.next : undefined,
  }),
  component: LoginPage,
});