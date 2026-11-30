import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { SECTIONS } from "@/content/session03";

export const Route = createFileRoute("/_authed/session/$slug/")({
  ssr: false,
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/sessions" }); // ARCHIVED: old b11-03 lesson disabled
    throw redirect({
      to: "/session/$slug/$section",
      params: { slug: params.slug, section: SECTIONS[0].key },
    });
  },
  component: () => (
    <div className="py-10 text-center text-sm text-brand-muted">
      <Link to="/sessions" className="underline">
        Volver a las sesiones
      </Link>
    </div>
  ),
});
