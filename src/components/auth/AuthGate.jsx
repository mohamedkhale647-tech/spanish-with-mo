import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
export async function requireSignedIn({ context, location }) {
  const s = await context.waitForAuth();
  if (s.user) return { user: s.user };
  // Logged-out visitors always land on the public main page first. Login opens only after the JOIN button.
  window.location.replace("/");
  return new Promise(() => {});
}
export function AuthGateError({ error }) { return <DefaultCatchBoundary error={error} />; }
