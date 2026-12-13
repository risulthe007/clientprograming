import { useInfiniteQuery } from '@tanstack/react-query';
import { CUSTOMER, getItems } from './api';

// Loads the lineup one page at a time and keeps it in the cache.
export function useLineup() {
  return useInfiniteQuery({
    queryKey: ['items', CUSTOMER],
    queryFn: ({ pageParam, signal }) => getItems(pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.next ?? undefined,
  });
}