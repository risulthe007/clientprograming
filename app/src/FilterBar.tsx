type Props = {
  stages: string[];
  active: string;
  onPick: (stage: string) => void;
};

export default function FilterBar({ stages, active, onPick }: Props) {
  return (
    <div className="filters" role="group" aria-label="Show stage">
      {['all', ...stages].map((stage) => (
        <button
          key={stage}
          type="button"
          aria-pressed={stage === active}
          onClick={() => onPick(stage)}
        >
          {stage === 'all' ? 'All stages' : stage}
        </button>
      ))}
    </div>
  );
}