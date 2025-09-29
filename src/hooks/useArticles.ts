import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchTopHeadlines } from '../api/newsApi';
import { CACHE_TTL_MS } from '../constants';
import type { Article } from '../types/news';
import {
  getCachedPage,
  setCachedPage,
  type CachedPage,
} from '../utils/storage';

export function useArticles() {
  //HOOK STATE:
  //articles: current list of fetched articles.
  const [articles, setArticles] = useState<Article[]>([]);
  //page: current pagination page.
  const [page, setPage] = useState(1);
  //totalResults: total number of articles reported by API.
  const [totalResults, setTotalResults] = useState(0);
  //loading: whether we’re fetching data (used for spinner).
  const [loading, setLoading] = useState(false);
  //refreshing: special state for pull-to-refresh.
  const [refreshing, setRefreshing] = useState(false);
  //error: error message if something goes wrong.
  const [error, setError] = useState<string | null>(null);

  //A ref holding a Set of pages currently being fetched. Prevents duplicate requests for the same page if user scrolls too fast.
  const inFlight = useRef<Set<number>>(new Set());

  //If totalResults is unknown (0), assume there are more. Otherwise, check if we’ve already loaded all articles.
  const hasMore = totalResults === 0 ? true : articles.length < totalResults;

  const mergeUnique = (prev: Article[], next: Article[]) => {
    const seen = new Set(prev.map(a => a.url));
    const merged = [...prev];
    for (const n of next) {
      if (!seen.has(n.url)) {
        merged.push(n);
        seen.add(n.url);
      }
    }
    return merged;
  };

  const loadPage = useCallback(
    async (targetPage: number, opts: { force?: boolean } = {}) => {
      if (inFlight.current.has(targetPage)) return;

      setError(null);
      if (targetPage === 1 && opts.force) setArticles([]);

      const now = Date.now();
      let usedCache = false;

      try {
        const cached: CachedPage | null = await getCachedPage(targetPage);
        if (!opts.force && cached && now - cached.timestamp <= CACHE_TTL_MS) {
          setTotalResults(cached.totalResults);
          setArticles(prev =>
            targetPage === 1
              ? cached.articles
              : mergeUnique(prev, cached.articles),
          );
          usedCache = true;
        }

        if (!usedCache) {
          inFlight.current.add(targetPage);
          if (targetPage === 1) setLoading(true);

          const data = await fetchTopHeadlines(targetPage);
          if (data.status !== 'ok') throw new Error('Failed to fetch');

          setTotalResults(data.totalResults);
          setArticles(prev =>
            targetPage === 1 ? data.articles : mergeUnique(prev, data.articles),
          );

          await setCachedPage({
            page: targetPage,
            timestamp: now,
            totalResults: data.totalResults,
            articles: data.articles,
          });
        }

        setPage(targetPage);
      } catch (e: any) {
        setError(e?.message ?? 'Something went wrong');
      } finally {
        inFlight.current.delete(targetPage);
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await loadPage(1, { force: true });
  }, [loadPage]);

  const loadMore = useCallback(async () => {
    if (loading || refreshing || !hasMore) return;
    await loadPage(page + 1);
  }, [loading, refreshing, hasMore, page, loadPage]);

  useEffect(() => {
    loadPage(1).catch(() => {});
  }, [loadPage]);

  return {
    articles,
    loading,
    error,
    page,
    totalResults,
    hasMore,
    refreshing,
    refresh,
    loadMore,
    reloadFirstPage: () => loadPage(1, { force: true }),
  } as const;
}
