import { createFileRoute, Outlet } from "@tanstack/react-router";
import PublicLayout from "@/components/PublicLayout";

export const Route = createFileRoute("/_site")({
  component: SiteLayout,
});

function SiteLayout() {
  return (
    <PublicLayout>
      <Outlet />
    </PublicLayout>
  );
}
