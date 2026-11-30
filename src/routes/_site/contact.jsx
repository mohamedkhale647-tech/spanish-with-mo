import { createFileRoute } from "@tanstack/react-router";
import ContactButtons from "@/components/ContactButtons";

export const Route = createFileRoute("/_site/contact")({
  head: () => ({ meta: [{ title: "Contacto · Spanish with Mo" }] }),
  component: () => (
    <div className="mx-auto max-w-xl px-5 py-14">
      <h1 className="text-4xl font-bold text-brand-cream">Contacto</h1>
      <p className="mt-2 text-lg text-brand-cream/80">Escríbele a Mo por email, WhatsApp o Instagram.</p>
      <ContactButtons className="mt-6" />
    </div>
  ),
});
