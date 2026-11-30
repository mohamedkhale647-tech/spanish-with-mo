import { useState } from "react";
import { Loader2, Volume2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function AudioReviewPlayer({ uri }) {
  const [url, setUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri });
      setUrl(signed_url);
    } catch {
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  if (url) {
    return <audio controls src={url} className="mt-2 h-9 w-full" />;
  }

  return (
    <button
      type="button"
      onClick={load}
      className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-brand-teal/30 bg-brand-teal/15 px-3 py-1.5 text-[11px] font-medium text-brand-cream"
    >
      {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Volume2 className="h-3 w-3" />}
      Escuchar grabación
    </button>
  );
}
