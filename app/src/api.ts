import type { Item, ItemsPage } from './types';

const API = 'https://vectorsigma.org/briefer/api/v1';
const CUSTOMER = 3;
const PAGE_SIZE = 12;

export class ApiError extends Error {
  status: number;
  retryAfter: number;
  constructor(status: number, retryAfter: number) {
    super(`HTTP ${status}`);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

async function getJSON<T>(url: URL): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new ApiError(res.status, Number(res.headers.get('Retry-After')) || 3);
  }
  return res.json();
}

export async function getItems(
  cursor: string | null,
  onWait: (seconds: number) => void,
  tries = 3,
): Promise<ItemsPage> {
  const url = new URL(`${API}/items`);
  url.searchParams.set('customer', String(CUSTOMER));
  url.searchParams.set('limit', String(PAGE_SIZE));
  if (cursor !== null) url.searchParams.set('cursor', cursor);

  for (let attempt = 1; ; attempt++) {
    try {
      return await getJSON<ItemsPage>(url);
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 429 || attempt === tries) {
        throw error;
      }
      onWait(error.retryAfter);
      await wait(error.retryAfter * 1000);
    }
  }
}

export async function getItem(id: string): Promise<Item> {
  const url = new URL(`${API}/items/${encodeURIComponent(id)}`);
  url.searchParams.set('customer', String(CUSTOMER));
  return getJSON<Item>(url);
}

export function friendlyError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) return 'The server is very busy right now. Please try again in a minute.';
    if (error.status === 404) return 'We could not find this information.';
    if (error.status >= 500) return 'The server has a problem. Please try again later.';
  }
  return 'It could not be loaded. Check your connection and try again.';
}