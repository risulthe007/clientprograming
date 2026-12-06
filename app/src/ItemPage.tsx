import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { friendlyError, getItem } from './api';
import type { Item } from './types';
import { capitalise, formatInfo, formatPrice } from './format';

export default function ItemPage() {
  const { id } = useParams();
  const [item, setItem] = useState<Item | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    getItem(id)
      .then((data) => {
        if (!cancelled) setItem(data);
      })
      .catch((e) => {
        if (!cancelled) setError(friendlyError(e));
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <main>
        <h1>Product</h1>
        <p role="alert" className="is-error">{error}</p>
        <p><Link to="/">Back to the lineup</Link></p>
      </main>
    );
  }

  if (item === null) {
    return (
      <main>
        <h1>Product</h1>
        <p role="status">Loading the product…</p>
      </main>
    );
  }

  return (
    <main>
      <h1>{item.name ?? 'Unnamed product'}</h1>
      <dl>
        <dt>Category</dt>
        <dd>{item.category ? capitalise(item.category) : '—'}</dd>
        <dt>Price</dt>
        <dd>{formatPrice(item.price)}</dd>
        <dt>Info</dt>
        <dd>{formatInfo(item)}</dd>
      </dl>
      <p><Link to="/">Back to the lineup</Link></p>
    </main>
  );
}