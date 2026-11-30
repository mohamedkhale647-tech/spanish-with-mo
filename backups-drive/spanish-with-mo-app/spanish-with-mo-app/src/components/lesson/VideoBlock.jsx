import { ExternalLink, Play } from "lucide-react";
import { getVideo } from "@/content/session03";

export function VideoBlock({ videoId }) {
  const video = getVideo(videoId);
  if (!video) return null;

  return (
    <figure className="overflow-hidden rounded-2xl border border-brand-line bg-brand-surface">
      <div className="relative aspect-video w-full bg-brand-ink">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.videoId}?rel=0&modestbranding=1`}
          title={video.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <div>
          <p className="text-sm font-medium text-brand-cream">{video.title}</p>
          <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-brand-muted">
            {video.source} · {video.note}
          </p>
        </div>
        <a
          href={video.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-amber hover:underline"
        >
          Abrir original <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </figcaption>
    </figure>
  );
}

export function VideoLinkBlock({ videoId, intro }) {
  const video = getVideo(videoId);
  if (!video) return null;

  const thumbnail =
    video.kind === "youtube" ? `https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg` : null;

  return (
    <a
      href={video.url}
      target="_blank"
      rel="noreferrer"
      className="group flex items-stretch gap-4 overflow-hidden rounded-2xl border border-brand-line bg-brand-surface p-3 transition-colors hover:border-brand-amber/40"
    >
      <div className="relative flex h-20 w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-ink">
        {thumbnail ? (
          <img src={thumbnail} alt="" className="h-full w-full object-cover opacity-70" />
        ) : (
          <span className="font-display text-2xl text-brand-amber">M</span>
        )}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-cream/90">
            <Play className="ml-0.5 h-4 w-4 text-brand-ink" />
          </span>
        </span>
      </div>
      <div className="flex flex-col justify-center">
        {intro && <p className="text-[10px] uppercase tracking-[0.18em] text-brand-muted">{intro}</p>}
        <p className="mt-1 text-sm font-medium leading-snug text-brand-cream group-hover:text-brand-amber">
          {video.title}
        </p>
        <p className="mt-1 text-[11px] text-brand-muted">{video.source}</p>
        <p className="mt-1 text-[11px] text-brand-teal">{video.note}</p>
      </div>
    </a>
  );
}
