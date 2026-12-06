import { useEffect, useState } from 'react';
import { friendlyError, getItems } from './api';
import type { Item } from './types';
import FilterBar from './FilterBar';
import SearchBox from './SearchBox';
import LineupTable from './LineupTable';

export default function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [waitMessage, setWaitMessage] = useState<string | null>(null);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  async function load(cursor: string | null) {
    setLoading(true);
    setError(null);
    try {
      const page = await getItems(cursor, (seconds) =>
        setWaitMessage(`Busy. Trying again in ${seconds} s…`),
      );
      setItems((prev) => (cursor === null ? page.items : [...prev, ...page.items]));
      setTotal(page.total ?? null);
      setNext(page.next ?? null);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
      setWaitMessage(null);
    }
  }

  useEffect(() => {
    load(null);
  }, []);

  const categories = [
    ...new Set(
      items.map((i) => i.category).filter((c): c is string => c != null),
    ),
  ].sort((a, b) => a.localeCompare(b, 'fi'));

  const q = query.trim().toLowerCase();
  const shown = items
    .filter(
      (i) =>
        (category === 'all' || i.category === category) &&
        (i.name ?? '').toLowerCase().includes(q),
    )
    .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? '', 'fi'));

  let body;
  if (loading && items.length === 0) {
    body = <p role="status">{waitMessage ?? 'Loading the products…'}</p>;
  } else if (error && items.length === 0) {
    body = (
      <p role="alert" className="is-error">
        The products could not be loaded. {error}
      </p>
    );
  } else if (items.length === 0) {
    body = <p role="status">There are no products to show right now. Please check back later.</p>;
  } else if (shown.length === 0) {
    body = <p role="status">Nothing matches your search.</p>;
  } else {
    body = <LineupTable items={shown} />;
  }

  return (
    <>
      <header>
        <nav aria-label="Main">
          <a href="../index.html">Home</a>
          <a href="./" aria-current="page">Lineup</a>
          <a href="../about.html">Area</a>
          <a href="../contact.html">Contact</a>
          <a href="https://example.com">Tickets</a>
        </nav>
      </header>
      <main>
        <h1>Lineup</h1>
        <p>Browse what is available. Filter by category or search by name.</p>

        <div className="lineup-tools">
          <FilterBar categories={categories} active={category} onPick={setCategory} />
          <SearchBox value={query} onChange={setQuery} />
        </div>

        {items.length > 0 && (
          <p role="status">
            {waitMessage ??
              (total != null
                ? `Showing ${items.length} of ${total}.`
                : `Showing ${items.length}.`)}
          </p>
        )}
        {error && items.length > 0 && (
          <p role="alert" className="is-error">{error}</p>
        )}

        <div className="days" id="lineup" aria-busy={loading}>
          {body}
        </div>

        {next !== null && (
          <p>
            <button type="button" disabled={loading} onClick={() => load(next)}>
              Show more
            </button>
          </p>
        )}
      </main>
      <footer>
        <p>Pohjanpiha Festival, Alavus</p>
      </footer>
    </>
  );
}