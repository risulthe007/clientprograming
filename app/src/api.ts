import type { Item, ItemsPage } from './types';

const API = 'https://vectorsigma.org/briefer/api/v1';
export const CUSTOMER = 3;
const PAGE_SIZE = 12;

export class ApiError extends Error {
  status: number;
  retryAfter: number | null;
  constructor(status: number, retryAfter: number | null) {
    super(`HTTP ${status}`);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

async function getJSON<T>(url: URL, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    const wait = Number(res.headers.get('Retry-After'));
    throw new ApiError(res.status, wait > 0 ? wait : null);
  }
  return res.json();
}

export function getItems(cursor: string | null, signal: AbortSignal): Promise<ItemsPage> {
  const url = new URL(`${API}/items`);
  url.searchParams.set('customer', String(CUSTOMER));
  url.searchParams.set('limit', String(PAGE_SIZE));
  if (cursor !== null) url.searchParams.set('cursor', cursor);
  url.searchParams.set('simulate', '429'); // TEST LINE - DELETE AFTER TESTING
  return getJSON<ItemsPage>(url, signal);
}

export function getItem(id: string, signal: AbortSignal): Promise<Item> {
  const url = new URL(`${API}/items/${encodeURIComponent(id)}`);
  url.searchParams.set('customer', String(CUSTOMER));
  return getJSON<Item>(url, signal);
}

export function friendlyError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) return 'The server is very busy right now. Please try again in a minute.';
    if (error.status === 404) return 'We could not find this information.';
    if (error.status >= 500) return 'The server has a problem. Please try again later.';
  }
  return 'It could not be loaded. Check your connection and try again.';
}