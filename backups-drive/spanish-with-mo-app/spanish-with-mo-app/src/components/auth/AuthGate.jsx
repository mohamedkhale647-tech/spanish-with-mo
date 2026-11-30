import { redirect } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
export async function requireSignedIn({ context, location }) {
  const s = await context.waitForAuth();
  if (s.user) return { user: s.user };
  throw redirect({ to: "/login" });
}
export function AuthGateError({ error }) { return <DefaultCatchBoundary error={error} />; }
