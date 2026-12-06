import { capitalise } from './format';

type Props = {
  categories: string[];
  active: string;
  onPick: (category: string) => void;
};

export default function FilterBar({ categories, active, onPick }: Props) {
  return (
    <div className="filters" role="group" aria-label="Show category">
      {['all', ...categories].map((category) => (
        <button
          key={category}
          type="button"
          aria-pressed={category === active}
          onClick={() => onPick(category)}
        >
          {category === 'all' ? 'All products' : capitalise(category)}
        </button>
      ))}
    </div>
  );
}