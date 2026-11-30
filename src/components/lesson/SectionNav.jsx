import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { SECTIONS } from "@/content/session03";

export default function SectionNav({ slug, currentKey, completed = [] }) {
  return (
    <div className="hide-scrollbar -mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <div className="flex min-w-max gap-1.5 pb-1">
        {SECTIONS.map((section, index) => {
          const active = section.key === currentKey;
          const done = completed.includes(section.key);
          return (
            <Link
              key={section.key}
              to="/session/$slug/$section"
              params={{ slug, section: section.key }}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-[12px] transition-colors ${
                active
                  ? "border-brand-amber bg-brand-amber text-[#0F2A44]"
                  : "border-brand-line bg-brand-surface text-brand-cream/70 hover:border-brand-amber/40"
              }`}
            >
              <span className={`font-mono text-[10px] ${active ? "text-[#0F2A44]/60" : "text-brand-muted"}`}>
                {String(index + 1).padStart(2, "0")}
              </span>
              {section.label}
              {done && !active && <Check className="h-3 w-3 text-brand-teal" />}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
