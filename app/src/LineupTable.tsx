import type { Item } from './types';
import { capitalise, formatInfo, formatPrice } from './format';

export default function LineupTable({ items }: { items: Item[] }) {
  return (
    <table>
      <caption>Products</caption>
      <thead>
        <tr>
          <th scope="col">Product</th>
          <th scope="col">Category</th>
          <th scope="col">Price</th>
          <th scope="col">Info</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id} data-stage={item.category ?? 'other'}>
            <td>{item.name ?? 'Unnamed product'}</td>
            <td>{item.category ? capitalise(item.category) : '—'}</td>
            <td>{formatPrice(item.price)}</td>
            <td>{formatInfo(item)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}