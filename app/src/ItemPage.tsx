import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { friendlyError, getItem } from './api';
import type { Item } from './types';
import { capitalise, formatDay, formatLength, formatMembers, formatTime } from './format';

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
        <h1>Artist</h1>
        <p role="alert" className="is-error">{error}</p>
        <p><Link to="/">Back to the lineup</Link></p>
      </main>
    );
  }

  if (item === null) {
    return (
      <main>
        <h1>Artist</h1>
        <p role="status">Loading the artist…</p>
      </main>
    );
  }

  return (
    <main>
      <h1>{item.artist ?? 'Unnamed artist'}</h1>
      {item.image && <img className="gig-image" src={item.image} alt="" />}
      <dl>
        <dt>Stage</dt>
        <dd>{item.stage ?? '—'}</dd>
        <dt>Day</dt>
        <dd>{formatDay(item.day)}</dd>
        <dt>Starts</dt>
        <dd>{formatTime(item.start)}</dd>
        <dt>Length</dt>
        <dd>{formatLength(item.length_min)}</dd>
        <dt>Genre</dt>
        <dd>{item.genre ? capitalise(item.genre) : '—'}</dd>
        <dt>Members</dt>
        <dd>{formatMembers(item.members)}</dd>
      </dl>
      <p><Link to="/">Back to the lineup</Link></p>
    </main>
  );
}