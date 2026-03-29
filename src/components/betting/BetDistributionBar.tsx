"use client";

type OptionStat = {
  id: string;
  label: string;
  totalAmount: number;
  percentage: number;
  isCorrect?: boolean;
};

const BAR_COLORS = [
  "from-emerald-500 to-emerald-400",
  "from-violet-500 to-violet-400",
  "from-amber-500 to-amber-400",
  "from-sky-500 to-sky-400",
  "from-rose-500 to-rose-400",
  "from-teal-500 to-teal-400",
];

export function BetDistributionBar({
  options,
  totalPool,
}: {
  options: OptionStat[];
  totalPool: number;
}) {
  return (
    <div className="space-y-3.5">
      {options.map((opt, i) => (
        <div key={opt.id} className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-display text-sm font-medium text-ink">
              {opt.label}
            </span>
            <div className="flex items-baseline gap-2 text-right">
              <span className="font-display text-lg font-bold text-ink">
                {opt.percentage}%
              </span>
              <span className="text-xs text-ink-muted">
                {opt.totalAmount.toLocaleString()} pts
              </span>
            </div>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface-4">
            <div
              className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${
                opt.isCorrect
                  ? "from-emerald-500 to-emerald-400"
                  : BAR_COLORS[i % BAR_COLORS.length]
              }`}
              style={{ width: `${Math.max(opt.percentage, 2)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
