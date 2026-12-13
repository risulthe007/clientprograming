import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { CUSTOMER, friendlyError, getItem } from './api';
import { capitalise, formatDay, formatLength, formatMembers, formatTime } from './format';

export default function ItemPage() {
  const { id = '' } = useParams();
  const { data: item, error, isPending } = useQuery({
    queryKey: ['item', CUSTOMER, id],
    queryFn: ({ signal }) => getItem(id, signal),
  });

  if (error && !item) {
    return (
      <main>
        <h1>Artist</h1>
        <p role="alert" className="is-error">{friendlyError(error)}</p>
        <p><Link to="/">Back to the lineup</Link></p>
      </main>
    );
  }

  if (isPending) {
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