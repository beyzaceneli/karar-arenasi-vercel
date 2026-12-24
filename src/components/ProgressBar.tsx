
interface ProgressBarProps {
  value: number;
  label?: string;
}

function ProgressBar({
  value,
  label = 'İlerleme',
}: ProgressBarProps) {
  const progress = Math.min(
    100,
    Math.max(0, value)
  );

  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5 sm:gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="min-w-0 wrap-anywhere text-xs font-semibold text-muted sm:text-sm">
          {label}
        </span>

        <span className="shrink-0 text-xs font-bold tabular-nums text-primary sm:text-sm">
          %{progress}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-3 w-full overflow-hidden rounded-full border-2 border-dark bg-surface sm:h-4"
      >
        <div
          className="h-full rounded-full bg-primary transition-all duration-300 motion-reduce:transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export default ProgressBar;
