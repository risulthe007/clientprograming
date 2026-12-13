import { Link } from 'react-router-dom';
import type { Item } from './types';
import { formatDay, formatTime } from './format';

export default function LineupTable({ items }: { items: Item[] }) {
  return (
    <div className="table-wrap">
      <table>
        <caption>Lineup</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Time</th>
            <th scope="col">Artist</th>
            <th scope="col">Stage</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} data-stage={item.stage ?? 'other'}>
              <td>{formatDay(item.day)}</td>
              <td>{formatTime(item.start)}</td>
              <td>
                <Link to={`/item/${item.id}`}>{item.artist ?? 'Unnamed artist'}</Link>
              </td>
              <td>{item.stage ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}