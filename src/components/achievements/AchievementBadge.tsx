export type AchievementBadgeProps = {
  name: string;
  description: string | null;
  icon: string | null;
  tier: string;
  unlocked: boolean;
  unlockedAt?: string | null;
};

export function AchievementBadge({
  name,
  description,
  icon,
  tier,
  unlocked,
  unlockedAt,
}: AchievementBadgeProps) {
  const tooltip = [name, description].filter(Boolean).join(" — ");
  return (
    <div
      className={`flex flex-col items-center gap-1 rounded-lg border p-3 transition ${
        unlocked
          ? "border-amber-600/50 bg-amber-950/20"
          : "border-slate-700 bg-slate-800/50 opacity-60"
      }`}
      title={tooltip}
    >
      <span
        className={`text-3xl ${unlocked ? "" : "grayscale opacity-70"}`}
        aria-hidden
      >
        {icon ?? "🏆"}
      </span>
      <span
        className={`text-center text-xs font-medium ${
          unlocked ? "text-slate-200" : "text-slate-500"
        }`}
      >
        {name}
      </span>
      {unlockedAt && (
        <span className="text-[10px] text-slate-500">
          {new Date(unlockedAt).toLocaleDateString()}
        </span>
      )}
    </div>
  );
}
