import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';

const FILTER_KEYS = ['search', 'status', 'priority', 'category', 'assignedTo', 'sla'];

/** Ticket list state lives in the URL so filters survive refresh/back and can be linked to. */
export function useTicketListParams({ defaultSort = 'newest', limit = 10 } = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const params = useMemo(() => {
    const value = Object.fromEntries(FILTER_KEYS.map((key) => [key, searchParams.get(key) || '']));
    return {
      ...value,
      sort: searchParams.get('sort') || defaultSort,
      page: Math.max(1, Number(searchParams.get('page')) || 1),
      limit,
    };
  }, [searchParams, defaultSort, limit]);

  const setParam = useCallback(
    (key, value) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set(key, value);
          else next.delete(key);
          if (key !== 'page') next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const reset = useCallback(() => setSearchParams({}, { replace: true }), [setSearchParams]);
  const activeFilters = FILTER_KEYS.filter((key) => params[key]).length;

  return { params, setParam, reset, activeFilters };
}
