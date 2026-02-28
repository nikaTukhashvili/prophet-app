"use client";

type OptionStat = {
  id: string;
  label: string;
  totalAmount: number;
  percentage: number;
  isCorrect?: boolean;
};

export function BetDistributionBar({ options, totalPool }: { options: OptionStat[]; totalPool: number }) {
  return (
    <div className="space-y-2">
      {options.map((opt) => (
        <div key={opt.id} className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-slate-300">{opt.label}</span>
            <span className="text-slate-500">
              {opt.totalAmount} pts ({opt.percentage}%)
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all ${
                opt.isCorrect ? "bg-emerald-500" : "bg-slate-600"
              }`}
              style={{ width: `${Math.max(opt.percentage, 2)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
