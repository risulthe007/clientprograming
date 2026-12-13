import { useState } from 'react';
import { friendlyError } from './api';
import { useLineup } from './useLineup';
import FilterBar from './FilterBar';
import SearchBox from './SearchBox';
import LineupTable from './LineupTable';
import { UNSAFE_NavigationContext } from 'react-router-dom';

export default function Listing() {
  const {
    data, error, isPending, isFetching, isFetchingNextPage,
    failureCount, hasNextPage, fetchNextPage, refetch,
  } = useLineup();
  const [stage, setStage] = useState('all');
  const [query, setQuery] = useState('');

  const items = data?.pages.flatMap((page) => page.items) ?? [];
  const total = data?.pages[0]?.total ?? null;
  const waitMessage =
    isFetching && failureCount > 0 ? `Busy. Trying again (${failureCount}/3)…` : null;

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
  if (isPending) {
    body = <p>{waitMessage ?? 'Loading the lineup…'}</p>;
  } else if (error && items.length === 0) {
    body = (
      <div role="alert" className="is-error">
        <p>The lineup could not be loaded. {friendlyError(error)}</p>
        <button type="button" onClick={() => refetch()}>Try again</button>
      </div>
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
        <p role="alert" className="is-error">{friendlyError(error)}</p>
      )}

      <div className="days" id="lineup" aria-busy={isFetching}>
        {body}
      </div>

      {hasNextPage && (
        <p>
          <button type="button" disabled={isFetching} onClick={() => fetchNextPage()}>
            {isFetchingNextPage ? 'Loading…' : 'Show more'}
          </button>
        </p>
      )}
    </main>
  );
}UNSAFE_NavigationContext