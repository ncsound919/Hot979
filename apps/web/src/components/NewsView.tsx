import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  X,
} from 'lucide-react';
import { apiUrl } from '../lib/api';

interface Article {
  id: string;
  title: string;
  source: string;
  url: string;
  date: string;
  description?: string;
  imageUrl?: string;
}

const CACHE_KEY = 'mpc_news_cache';
const CACHE_TTL_MS = 3_600_000;

interface CachedFeed {
  timestamp: number;
  articles: Article[];
}

function readCache(): CachedFeed | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedFeed>;
    if (typeof parsed.timestamp !== 'number' || !Array.isArray(parsed.articles)) return null;
    return { timestamp: parsed.timestamp, articles: parsed.articles };
  } catch {
    return null;
  }
}

export default function NewsView() {
  const [news, setNews] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [readingUrl, setReadingUrl] = useState<string | null>(null);

  const fetchNews = async (force = false) => {
    setLoading(true);
    setError(null);

    try {
      // Serve the 1-hour cache before hitting the network, unless forced.
      const cached = force ? null : readCache();
      if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
        setNews(cached.articles);
        setLoading(false);
        return;
      }

      const res = await fetch(apiUrl('/api/news'));
      if (!res.ok) throw new Error('Network response was not ok');
      const data = await res.json();

      const articles = data.articles || [];
      setNews(articles);

      // Save to cache
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({
          timestamp: Date.now(),
          articles: articles,
        }),
      );
    } catch (err) {
      console.error('Failed to fetch news', err);
      // Fall back to cache when the network fails.
      const cached = readCache();
      if (cached) {
        setNews(cached.articles);
      } else {
        setError('Unable to load the latest wire. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="relative">
      {readingUrl && (
        <div className="fixed inset-0 z-50 flex justify-center bg-black/70 backdrop-blur-sm">
          <div className="relative flex h-full w-full max-w-md flex-col bg-ink">
            <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] px-4 pt-[env(safe-area-inset-top)]">
              <span className="min-w-0 truncate font-mono text-[9px] text-white/35">
                {readingUrl}
              </span>
              <button
                onClick={() => setReadingUrl(null)}
                aria-label="Close article"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.05] text-white/60 active:bg-white/10"
              >
                <X size={15} />
              </button>
            </div>
            <div className="relative flex-1 bg-white">
              <iframe
                src={apiUrl(`/api/proxy?url=${encodeURIComponent(readingUrl)}`)}
                className="h-full w-full border-none"
                sandbox="allow-scripts allow-forms allow-popups"
                title="In-App Browser"
              />
            </div>
          </div>
        </div>
      )}

      <header className="mb-5 flex items-start justify-between gap-3 px-1">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/30">
            Hip hop &amp; culture
          </p>
          <h2 className="mt-1 font-display text-[24px] font-semibold tracking-[-0.01em] text-white">
            The Wire
          </h2>
        </div>
        <button
          onClick={() => fetchNews(true)}
          disabled={loading}
          aria-label="Refresh news"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/[0.07] bg-white/[0.03] text-white/40 transition-colors active:bg-white/10 disabled:opacity-40"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : undefined} />
        </button>
      </header>

      {error ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/[0.06] bg-panel px-5 py-8 text-center">
          <AlertCircle className="text-hot" size={22} />
          <p className="max-w-[16rem] text-[11px] leading-relaxed text-white/40">{error}</p>
          <button
            onClick={() => fetchNews(true)}
            className="mt-1 rounded-full border border-hot/40 px-4 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-hot-soft active:bg-hot/10"
          >
            Try again
          </button>
        </div>
      ) : loading && news.length === 0 ? (
        <div className="space-y-2">
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="h-24 animate-pulse rounded-2xl border border-white/[0.04] bg-panel"
            />
          ))}
        </div>
      ) : news.length === 0 ? (
        <p className="py-12 text-center text-[11px] text-white/30">No headlines right now.</p>
      ) : (
        <div className="space-y-2">
          {news.map((item, index) => {
            const isExpanded = expandedId === item.id;
            const featured = index === 0;

            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-white/[0.06] bg-panel"
              >
                {featured && item.imageUrl && (
                  <button
                    onClick={() => toggleExpand(item.id)}
                    aria-label={item.title}
                    className="relative block aspect-[16/9] w-full overflow-hidden bg-panel-2"
                  >
                    <img
                      src={item.imageUrl}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-panel via-transparent to-transparent" />
                  </button>
                )}

                <button
                  onClick={() => toggleExpand(item.id)}
                  className="flex w-full items-start gap-3 p-4 text-left active:bg-white/[0.02]"
                >
                  {!featured && item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt=""
                      loading="lazy"
                      className="h-14 w-14 shrink-0 rounded-xl bg-panel-2 object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <h3
                      className={`font-semibold leading-snug text-white ${
                        featured ? 'text-[15px]' : 'text-[12.5px]'
                      }`}
                    >
                      {item.title}
                    </h3>
                    <div className="mt-1.5 flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.08em] text-white/30">
                      <span className="truncate">{item.source}</span>
                      <span className="shrink-0">·</span>
                      <span className="shrink-0">{item.date}</span>
                    </div>
                  </div>
                  <span className="mt-0.5 shrink-0 text-white/20">
                    {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </span>
                </button>

                {isExpanded && (
                  <div className="border-t border-white/[0.04] px-4 pb-4 pt-3">
                    <p className="text-[11px] leading-relaxed text-white/50">
                      {item.description || 'No summary available for this article.'}
                    </p>
                    <button
                      onClick={() => setReadingUrl(item.url)}
                      className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-violet active:text-white"
                    >
                      Read full article <ArrowUpRight size={11} />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
