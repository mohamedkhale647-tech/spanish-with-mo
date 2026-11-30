import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/auth/LoginPage";
import { hasJoin } from "@/lib/joinFlag";

export const Route = createFileRoute("/login")({
  ssr: false,
  beforeLoad: async ({ context }) => {
    const s = await context.waitForAuth();
    if (!s.user && !hasJoin()) { window.location.replace("/"); return new Promise(() => {}); }
  },
  component: LoginPage,
});
