import { useEffect, useState } from 'react';
import { friendlyError, getItems } from './api';
import type { Item } from './types';
import FilterBar from './FilterBar';
import SearchBox from './SearchBox';
import LineupTable from './LineupTable';

export default function Listing() {
  const [items, setItems] = useState<Item[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [waitMessage, setWaitMessage] = useState<string | null>(null);
  const [stage, setStage] = useState('all');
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

  const stages = [
    ...new Set(items.map((i) => i.stage).filter((s): s is string => s != null)),
  ].sort((a, b) => a.localeCompare(b, 'fi'));

  const q = query.trim().toLowerCase();
  const shown = items
    .filter(
      (i) =>
        (stage === 'all' || i.stage === stage) &&
        (i.artist ?? '').toLowerCase().includes(q),
    )
    .sort(
      (a, b) =>
        (a.day ?? '').localeCompare(b.day ?? '') ||
        (a.start ?? '').localeCompare(b.start ?? '') ||
        (a.artist ?? '').localeCompare(b.artist ?? '', 'fi'),
    );

  let body;
  if (loading && items.length === 0) {
    body = <p>{waitMessage ?? 'Loading the lineup…'}</p>;
  } else if (error && items.length === 0) {
    body = (
      <p role="alert" className="is-error">
        The lineup could not be loaded. {error}
      </p>
    );
  } else if (items.length === 0) {
    body = <p>There are no artists to show right now. Please check back later.</p>;
  } else if (shown.length === 0) {
    body = <p>No artist matches your search.</p>;
  } else {
    body = <LineupTable items={shown} />;
  }

  return (
    <main>
      <h1>Lineup</h1>
      <p>Plan your day: see who plays, on which stage and when.</p>

      <div className="lineup-tools">
        <FilterBar stages={stages} active={stage} onPick={setStage} />
        <SearchBox value={query} onChange={setQuery} />
      </div>

      <p role="status">
        {waitMessage ??
          (items.length > 0
            ? total != null
              ? `Showing ${shown.length} of ${total}.`
              : `Showing ${shown.length}.`
            : '')}
      </p>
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
  );
}