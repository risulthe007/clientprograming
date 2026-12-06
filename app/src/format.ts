import type { Item } from './types';

export function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatPrice(price: number | null | undefined): string {
  if (price == null) return 'Ask at the counter';
  return price.toLocaleString('fi-FI', { style: 'currency', currency: 'EUR' });
}

export function formatInfo(item: Item): string {
  const parts: string[] = [];
  if (item.vegan === true) parts.push('Vegan');
  if (item.allergens && item.allergens.length > 0) {
    parts.push(`Contains: ${item.allergens.join(', ')}`);
  }
  return parts.length > 0 ? parts.join('. ') : '—';
}