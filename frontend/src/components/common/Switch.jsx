import clsx from 'clsx';

export default function Switch({ checked, onChange, label, description, disabled, id }) {
  return (
    <label className={clsx('flex items-start gap-3', disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer')} htmlFor={id}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={clsx('relative mt-0.5 inline-flex h-6 w-11 shrink-0 rounded-full transition-colors', checked ? 'bg-black' : 'bg-black/15')}
      >
        <span className={clsx('absolute top-1 left-1 size-4 rounded-full bg-white shadow transition-transform', checked && 'translate-x-5')} />
      </button>
      {(label || description) && (
        <span className="text-sm">
          {label && <span className="block font-medium text-ink">{label}</span>}
          {description && <span className="block text-ink/60">{description}</span>}
        </span>
      )}
    </label>
  );
}
