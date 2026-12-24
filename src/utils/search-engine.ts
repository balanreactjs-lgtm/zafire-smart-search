import type { DataMapper, SearchItem } from '../types';

/**
 * Normalizes raw or pre-shaped records into SearchItem objects.
 */
export function normalizeItems<TRaw = unknown>(
  records: ReadonlyArray<SearchItem<TRaw> | TRaw>,
  mapper?: DataMapper<TRaw>
): SearchItem<TRaw>[] {
  if (!Array.isArray(records)) return [];

  return records.map((record, idx) => {
    if (mapper) {
      return mapper(record as TRaw);
    }
    const candidate = record as Partial<SearchItem<TRaw>>;
    return {
      id: candidate.id ?? `item-${idx}`,
      category: candidate.category ?? 'general',
      title: candidate.title ?? String(record),
      subtitle: candidate.subtitle,
      meta: candidate.meta,
      badge: candidate.badge,
      badgeTone: candidate.badgeTone ?? 'neutral',
      keywords: candidate.keywords,
      raw: candidate.raw ?? (record as TRaw),
    };
  });
}

/**
 * Scores and filters SearchItems client-side across title, subtitle, meta,
 * category, badge, and extra keywords. Exact and prefix title matches rank first.
 */
export function filterAndRankItems<TRaw = unknown>(
  items: ReadonlyArray<SearchItem<TRaw>>,
  query: string,
  activeFilter: string,
  maxResults: number
): SearchItem<TRaw>[] {
  const normalizedFilter = activeFilter.trim().toLowerCase();
  const trimmedQuery = query.trim().toLowerCase();
  const tokens = trimmedQuery ? trimmedQuery.split(/\s+/).filter(Boolean) : [];

  const scoped = items.filter((item) => {
    if (!normalizedFilter || normalizedFilter === 'all') return true;
    return item.category.toLowerCase() === normalizedFilter;
  });

  if (tokens.length === 0) {
    return scoped.slice(0, maxResults);
  }

  const scored: Array<{ item: SearchItem<TRaw>; score: number }> = [];

  for (const item of scoped) {
    const title = item.title.toLowerCase();
    const subtitle = (item.subtitle ?? '').toLowerCase();
    const meta = (item.meta ?? '').toLowerCase();
    const badge = (item.badge ?? '').toLowerCase();
    const category = item.category.toLowerCase();
    const keywords = (item.keywords ?? []).join(' ').toLowerCase();
    const haystack = `${title} ${subtitle} ${meta} ${badge} ${category} ${keywords}`;

    const matchesAllTokens = tokens.every((token) => haystack.includes(token));
    if (!matchesAllTokens) continue;

    let score = 0;
    if (title === trimmedQuery) score += 100;
    else if (title.startsWith(trimmedQuery)) score += 60;
    else if (title.includes(trimmedQuery)) score += 40;

    for (const token of tokens) {
      if (title.includes(token)) score += 20;
      if (subtitle.includes(token)) score += 12;
      if (meta.includes(token)) score += 8;
      if (keywords.includes(token)) score += 6;
      if (badge.includes(token) || category.includes(token)) score += 4;
    }

    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
  return scored.slice(0, maxResults).map((entry) => entry.item);
}

/**
 * Simple cancellable debounce helper with zero dependencies.
 */
export function debounce<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  delayMs: number
): { (...args: TArgs): void; cancel: () => void } {
  let timerId: ReturnType<typeof setTimeout> | null = null;

  const debounced = (...args: TArgs) => {
    if (timerId !== null) clearTimeout(timerId);
    if (delayMs <= 0) {
      fn(...args);
      return;
    }
    timerId = setTimeout(() => {
      timerId = null;
      fn(...args);
    }, delayMs);
  };

  debounced.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  return debounced;
}
